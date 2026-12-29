// Disposable PostgreSQL with Supabase-style role and subject context.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const db = new PGlite();
const a = crypto.randomUUID(),
  b = crypto.randomUUID(),
  p = crypto.randomUUID();
await db.exec(
  `create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values('${a}'),('${b}');create function auth.uid() returns uuid language sql stable as $$ select current_setting('request.jwt.claim.sub')::uuid $$; grant usage on schema auth to authenticated;`,
);
for (const name of readdirSync("../supabase/migrations")
  .filter((n) => n.endsWith(".sql"))
  .sort())
  await db.exec(readFileSync("../supabase/migrations/" + name, "utf8"));
const query = async (sql) => (await db.query(sql)).rows;
const tables = await query(
  "select tablename,rowsecurity from pg_tables where schemaname='public'",
);
assert(tables.length > 10 && tables.every((t) => t.rowsecurity));
const subject = (id) =>
  db.exec(`set role authenticated;set request.jwt.claim.sub='${id}'`);
await subject(a);
await db.exec(
  `insert into projects(id,owner_id,title) values('${p}','${a}','private');insert into surveys(project_id,payload,token_digest) values('${p}','{"questions":["q"]}',encode(sha256(convert_to(repeat('x',43),'UTF8')),'hex'));`,
);
await subject(b);
for (const t of tables)
  assert.deepEqual(await query("select * from " + t.tablename), []);
assert.deepEqual(
  await query(`update projects set title='other' where id='${p}' returning id`),
  [],
);
await assert.rejects(
  db.exec(`insert into projects(owner_id,title) values('${a}','spoof')`),
  /row-level security/,
);
await db.exec("set role anon");
await assert.rejects(
  query("select * from survey_responses"),
  /permission denied/,
);
const submit = async (consent) =>
  query(
    `select answer_survey(repeat('x',43),'["Yes"]',${consent},repeat('k',16)) as result`,
  );
assert.equal((await submit(false))[0].result, null);
await submit(true);
await submit(true);
await subject(b);
assert.deepEqual(await query("select * from survey_responses"), []);
await subject(a);
assert.equal((await query("select * from survey_responses")).length, 1);
await db.exec("update surveys set active=false");
assert.equal((await submit(true))[0].result, null);
console.log(
  tables.length,
  "tables with RLS; two-user denial, anonymous consent, retry and closure passed",
);
await db.close();
