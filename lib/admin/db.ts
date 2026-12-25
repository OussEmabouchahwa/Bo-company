import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient, type Client, type InStatement, type InValue, type Transaction } from "@libsql/client";

/**
 * Database of the admin (/admin). A local file by default, Turso online: same SQL for both.
 * Vercel wipes its disk, so a missing address there is an error and never a local file.
 * The two names are the ones the Turso integration of Vercel fills in by itself.
 */
const url = process.env.TURSO_DATABASE_URL || (process.env.VERCEL ? "" : "file:data/bo.db");
export const dbReady = url !== "";
/** `npm run demo`: made-up data, erased at each start. */
export const isDemo = url === "file:data/demo.db";

/**
 * Money is in cents, days are "YYYY-MM-DD", moments are milliseconds.
 * shortcut: only creates missing tables, add ALTER TABLE steps once a column changes on a live database.
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, admin_id INTEGER NOT NULL REFERENCES admins(id), device TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS hits (key TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS hits_key ON hits(key, at);
CREATE TABLE IF NOT EXISTS clients (id INTEGER PRIMARY KEY, name TEXT NOT NULL, company TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, note TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY, name TEXT NOT NULL, contact TEXT NOT NULL, service TEXT NOT NULL, package TEXT NOT NULL, price INTEGER, brief TEXT NOT NULL, locale TEXT NOT NULL, source TEXT NOT NULL, status TEXT NOT NULL, note TEXT NOT NULL, client_id INTEGER REFERENCES clients(id), created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS projects (id INTEGER PRIMARY KEY, client_id INTEGER NOT NULL REFERENCES clients(id), title TEXT NOT NULL, service TEXT NOT NULL, package TEXT NOT NULL, status TEXT NOT NULL, price INTEGER NOT NULL, monthly INTEGER NOT NULL, start_on TEXT NOT NULL, due_on TEXT, note TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS payments (id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id), label TEXT NOT NULL, amount INTEGER NOT NULL, due_on TEXT NOT NULL, paid_on TEXT);
CREATE TABLE IF NOT EXISTS quotes (id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, lead_id INTEGER REFERENCES leads(id), client_id INTEGER REFERENCES clients(id), project_id INTEGER REFERENCES projects(id), name TEXT NOT NULL, contact TEXT NOT NULL, locale TEXT NOT NULL, title TEXT NOT NULL, service TEXT NOT NULL, package TEXT NOT NULL, items TEXT NOT NULL, plan TEXT NOT NULL, days INTEGER, valid_on TEXT NOT NULL, note TEXT NOT NULL, created_at INTEGER NOT NULL, sent_at INTEGER, seen_at INTEGER, accepted_at INTEGER);
CREATE TABLE IF NOT EXISTS steps (id INTEGER PRIMARY KEY, project_id INTEGER NOT NULL REFERENCES projects(id), label TEXT NOT NULL, done_at INTEGER);
CREATE TABLE IF NOT EXISTS seen (key TEXT PRIMARY KEY, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS steps_project ON steps(project_id);
CREATE INDEX IF NOT EXISTS projects_client ON projects(client_id);
CREATE INDEX IF NOT EXISTS payments_project ON payments(project_id);
`;

async function open() {
  if (!url) throw new Error("TURSO_DATABASE_URL is missing");
  if (url.startsWith("file:")) mkdirSync(dirname(url.slice(5)), { recursive: true });
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  await client.executeMultiple(SCHEMA);
  return client;
}

let client: Promise<Client> | undefined;
const db = () =>
  (client ??= open().catch((e) => {
    client = undefined; // a failed connection is tried again on the next request
    throw e;
  }));

export async function all<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const { rows } = await (await db()).execute({ sql, args });
  return rows.map((row) => ({ ...row }) as T);
}

export async function one<T>(sql: string, args: InValue[] = []): Promise<T | undefined> {
  return (await all<T>(sql, args))[0];
}

/** Runs the writes together: all of them, or none if one fails. */
export async function write(...steps: InStatement[]) {
  await (await db()).batch(steps, "write");
}

/** Same promise as write(), when a step needs the id made by the one before. */
export async function transaction<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  const tx = await (await db()).transaction("write");
  try {
    const result = await work(tx);
    await tx.commit();
    return result;
  } finally {
    tx.close(); // undoes everything when commit was not reached
  }
}
