/**
 * npm run admin:create  makes the admin account, or gives a new password to an e-mail that already has one.
 * npm run demo          fills data/demo.db with made-up data, then opens the site on http://localhost:3300/admin
 */
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { isDemo, write } from "../lib/admin/db.ts";
import { MIN_PASSWORD, hash } from "../lib/admin/password.ts";
import { fillDemo } from "./demo.ts";

async function create() {
  let hidden = false;
  // done() is called at once: a question left in the queue would be hidden with the password that follows it
  const output = new Writable({
    write(chunk, encoding, done) {
      if (!hidden) process.stdout.write(chunk, encoding);
      done();
    },
  });
  const lines = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY });
  const typed = lines[Symbol.asyncIterator]();
  const ask = async (question: string, secret = false) => {
    lines.setPrompt(question);
    lines.prompt();
    hidden = secret;
    const { value, done } = await typed.next();
    hidden = false;
    if (secret) process.stdout.write("\n");
    if (done) throw new Error("Arrêté avant la fin. Rien n'a été enregistré.");
    return value;
  };
  try {
    const name = (await ask("Votre prénom : ")).trim();
    const email = (await ask("E-mail de connexion : ")).trim().toLowerCase();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Le prénom ou l'e-mail n'est pas valide.");
    const password = await ask(`Mot de passe, ${MIN_PASSWORD} caractères au minimum (il ne s'affiche pas) : `, true);
    if (password.length < MIN_PASSWORD) throw new Error(`Trop court : ${MIN_PASSWORD} caractères au minimum.`);
    if (password !== (await ask("Encore une fois : ", true))) throw new Error("Les deux mots de passe sont différents.");
    await saveAccount(name, email, password);
    console.log(`\nC'est prêt. Connectez-vous sur /admin avec ${email}.`);
  } finally {
    lines.close();
  }
}

/** A new password also signs out every device of that account. */
async function saveAccount(name: string, email: string, password: string) {
  await write(
    { sql: "INSERT INTO admins (name, email, password) VALUES (?, ?, ?) ON CONFLICT (email) DO UPDATE SET name = excluded.name, password = excluded.password", args: [name, email, await hash(password)] },
    { sql: "DELETE FROM sessions WHERE admin_id = (SELECT id FROM admins WHERE email = ?)", args: [email] },
  );
}

async function demo() {
  const { DEMO_EMAIL, DEMO_PASSWORD } = process.env;
  if (!isDemo || !DEMO_EMAIL || !DEMO_PASSWORD) throw new Error("La démo efface sa base : elle ne démarre qu'avec .env.demo. Lancez npm run demo.");
  await fillDemo();
  await saveAccount("Oussema", DEMO_EMAIL, DEMO_PASSWORD);
  console.log("Démo prête. Ouvrez http://localhost:3300/admin et appuyez sur « Se connecter ». Pour arrêter : Ctrl + C.");
  spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", "3300"], { stdio: "inherit" }).on("exit", (code) => process.exit(code ?? 0));
}

const command = { create, demo }[process.argv[2] as "create" | "demo"];
if (!command) throw new Error("Utilisez npm run admin:create ou npm run demo.");
command().catch((e: Error) => {
  console.error(`\n${e.message}`);
  process.exitCode = 1;
});
