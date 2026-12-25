import assert from "node:assert/strict";
import { test } from "node:test";
import { clip, isLate, monday, schedule, tasks } from "./agenda.ts";
import { toCsv } from "./csv.ts";
import { last12Months, nextMonth, readContact, whatsapp } from "./format.ts";
import { Invalid, cents, day, id, pick, text } from "./parse.ts";
import { hash, verify } from "./password.ts";

const form = (values: Record<string, string>) => {
  const fd = new FormData();
  for (const [key, value] of Object.entries(values)) fd.set(key, value);
  return fd;
};

test("passwords: right one opens, wrong one does not, same password never gives the same hash", async () => {
  const saved = await hash("une phrase facile");
  assert.equal(await verify("une phrase facile", saved), true);
  assert.equal(await verify("une phrase facilE", saved), false);
  assert.notEqual(await hash("une phrase facile"), saved);
  // the hash used for unknown e-mails must be readable, or the login would answer faster for them
  assert.equal(await verify("x", `${"A".repeat(22)}.${"A".repeat(43)}`), false);
});

test("amounts are read in cents, nonsense is refused", () => {
  const read = (v: string) => cents(form({ price: v }), "price");
  assert.equal(read("1 250,50 €"), 125050);
  assert.equal(read("49.9"), 4990);
  assert.equal(read("0,29"), 29);
  assert.equal(read(""), null);
  for (const bad of ["-5", "abc", "1e9", "12,345", "1,2,3", "99999999"]) assert.throws(() => read(bad), Invalid, bad);
});

test("dates, ids and choices from the browser are checked", () => {
  assert.equal(day(form({ d: "2028-02-29" }), "d"), "2028-02-29");
  assert.equal(day(form({ d: "" }), "d"), null);
  for (const bad of ["2026-02-31", "2026-13-01", "24/12/2026", "x"]) assert.throws(() => day(form({ d: bad }), "d"), Invalid, bad);
  for (const bad of ["0", "-1", "1.5", "1 OR 1=1", ""]) assert.throws(() => id(form({ id: bad })), Invalid, bad);
  assert.throws(() => pick(form({ on: "admins" }), "on", ["leads", "clients"]), Invalid);
  assert.throws(() => text(form({ name: "  " }), "name", 80, "vide"), /vide/);
  assert.throws(() => text(form({ name: "x".repeat(81) }), "name", 80), Invalid);
});

test("a price is split without losing a cent", () => {
  const total = (list: { amount: number }[]) => list.reduce((n, p) => n + p.amount, 0);
  assert.deepEqual(schedule("half", 5501, "2026-12-01", "2026-12-20"), [
    { label: "Acompte 50 %", amount: 2751, due_on: "2026-12-01" },
    { label: "Solde 50 %", amount: 2750, due_on: "2026-12-20" },
  ]);
  for (const price of [1, 99, 100, 48000]) assert.equal(total(schedule("half", price, "2026-12-01", null)), price);
  assert.equal(schedule("month", 9500, "2026-12-01", null).length, 1);
  assert.deepEqual(schedule("none", 9500, "2026-12-01", null), []);
  assert.deepEqual(schedule("half", 0, "2026-12-01", null), []);
});

test("months: end of month, change of year", () => {
  assert.equal(nextMonth("2026-01-31"), "2026-02-28");
  assert.equal(nextMonth("2027-12-15"), "2028-01-15");
  assert.equal(last12Months("2026-12-24").join(), Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, "0")}`).join());
  assert.equal(last12Months("2026-03-01")[0], "2025-04");
  assert.equal(monday("2026-12-24"), "2026-12-21");
  assert.equal(monday("2026-12-27"), "2026-12-21");
});

test("a balance waits for the delivery, a deposit does not", () => {
  const p = { due_on: "2026-12-20", paid_on: null, status: "doing", delivery: "2026-12-20" };
  assert.equal(isLate(p, "2026-12-24"), false);
  assert.equal(isLate({ ...p, status: "done" }, "2026-12-24"), true);
  assert.equal(isLate({ ...p, due_on: "2026-12-01" }, "2026-12-24"), true);
  assert.equal(isLate({ ...p, delivery: null }, "2026-12-24"), true);
  assert.equal(isLate({ ...p, status: "done", paid_on: "2026-12-22" }, "2026-12-24"), false);
  assert.equal(isLate({ ...p, status: "done" }, "2026-12-20"), false);
});

test("what to do first: late things on top, quiet things left out", () => {
  const now = Date.parse("2026-12-24T12:00:00Z");
  const hour = 36e5;
  const lead = (id: number, status: string, hours: number) => ({ id, name: `L${id}`, status, created_at: now - hours * hour, updated_at: now - hours * hour });
  const list = tasks(
    {
      leads: [lead(1, "new", 2), lead(2, "new", 30), lead(3, "quoted", 24), lead(4, "quoted", 200)],
      projects: [
        { id: 1, title: "Loin", client: "A", due_on: "2027-02-01", monthly: 0, last_due: null },
        { id: 2, title: "Demain", client: "A", due_on: "2026-12-25", monthly: 0, last_due: null },
        { id: 3, title: "Mois", client: "A", due_on: null, monthly: 1, last_due: "2026-11-20" },
        { id: 4, title: "Mois à jour", client: "A", due_on: null, monthly: 1, last_due: "2026-12-20" },
      ],
      accepted: [{ id: 5, name: "Salma", title: "Boutique", accepted_at: now }],
      payments: [{ id: 1, project_id: 9, label: "Acompte", title: "P", client: "A", due_on: "2026-12-14", paid_on: null, status: "doing", delivery: "2027-01-01" }],
    },
    now,
    "2026-12-24",
  );
  assert.deepEqual(
    list.map((t) => `${t.kind}${t.id}`),
    ["accepted5", "payment9", "lead2", "lead1", "quote4", "monthly3", "delivery2"],
  );
});

test("planning: clips stay inside, a late project reaches today", () => {
  const at = (start_on: string, due_on: string) => clip({ start_on, due_on }, "2026-12-14", 42, "2026-12-24");
  assert.equal(at("2026-10-01", "2026-11-01")!.width, 0);
  assert.ok(at("2026-10-01", "2026-11-01")!.late > 0);
  assert.equal(at("2027-03-01", "2027-03-09"), null);
  assert.equal(at("2026-12-01", "2027-06-01")!.width, 100);
  assert.equal(at("2026-12-20", "2026-12-24")!.late, 0);
});

test("contacts and WhatsApp numbers", () => {
  assert.deepEqual(readContact("Salma@Example.com / +216 00 000 001"), { email: "salma@example.com", phone: "+216 00 000 001" });
  assert.deepEqual(readContact("@mon.compte"), { email: "", phone: "" });
  assert.equal(whatsapp("20 000 000", "é&"), "https://wa.me/21620000000?text=%C3%A9%26");
  assert.equal(whatsapp("00216 00 000 001", ""), "https://wa.me/21600000001?text=");
  assert.equal(whatsapp("123", ""), null);
});

test("a name cannot become a formula in Excel", () => {
  assert.equal(toCsv([["=HYPERLINK(1)", 'a"b', "+216"]]), "\uFEFF\"'=HYPERLINK(1)\";\"a\"\"b\";\"'+216\"");
});
