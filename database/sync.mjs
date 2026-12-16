// Chỉ dành cho dự án HidroYa. Mặc định kiểm tra hai lần rồi hoàn tác.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { pool } from "../src/server.ts";

const apply = process.argv.includes("--apply");
const url = new URL(process.env.DATABASE_URL);
if (
  url.username !== "postgres.mcddynudahawvegbsvje" ||
  !url.hostname.endsWith(".pooler.supabase.com") ||
  process.env.APP_ORIGIN !== "https://hidroya.vercel.app"
) {
  throw Error("Cấu hình không trỏ đúng dự án sản xuất HidroYa.");
}
const sql = readFileSync("database/schema.sql", "utf8").replaceAll(
  "\r\n",
  "\n",
);
const start = sql.indexOf("\nbegin;"),
  end = sql.lastIndexOf("\ncommit;");
if (
  start < 0 ||
  end <= start ||
  !sql.includes("create schema if not exists hidroya;") ||
  /^\s*(drop|truncate|delete|update|insert into hidroya\.(profiles|progress|bookmarks|saved_glossary|preferences))\b/im.test(
    sql,
  )
)
  throw Error("Kiểm tra thủ công tệp SQL trước khi đồng bộ.");
const script = sql.slice(start + 7, end);
const db = new DatabaseSync("database/catalog.sqlite", { readOnly: true });
const names = db
  .prepare("select name from sqlite_master where type='table'")
  .all()
  .map((r) => r.name);
db.close();
const pg = pool();
let client;
try {
  client = await pg.connect();
  await client.query(
    "begin; set local lock_timeout='5s'; set local statement_timeout='20s';",
  );
  for (let i = 1; i <= 2; i++) {
    const results = await client.query(script);
    const changed = results
      .filter((r) => r.command === "INSERT")
      .reduce((n, r) => n + r.rowCount, 0);
    console.log("Lượt", i, "· số dòng học liệu thay đổi", changed);
    if (i === 2 && changed !== 0) throw Error("SQL chưa ổn định khi chạy lại.");
  }
  const { rows } = await client.query(
    `select tablename from pg_tables
    where schemaname='hidroya' and rowsecurity and tablename=any($1::text[])
    and not has_schema_privilege('anon','hidroya','usage')
    and not has_schema_privilege('authenticated','hidroya','usage')`,
    [names],
  );
  if (rows.length !== names.length)
    throw Error("Kiểm tra bảng và phân quyền thất bại.");
  await client.query(apply ? "commit" : "rollback");
  console.log(
    rows.length,
    "bảng đã bật RLS.",
    apply ? "Đã đồng bộ Supabase." : "Đã hoàn tác kiểm tra.",
  );
} catch (e) {
  if (client) await client.query("rollback").catch(() => {});
  console.error(
    "Đồng bộ thất bại.",
    e.code || "Kiểm tra cấu hình và dữ liệu.",
    e.position || "",
  );
  process.exitCode = 1;
} finally {
  client?.release();
  await pg.end();
}
