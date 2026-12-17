import { pool } from "@/server";
import { codes, type Lang } from "@/data";
import { toHiragana } from "wanakana";
import { createRequire } from "node:module";
import { join } from "node:path";

function lookup(c: Lang, q: string) {
  const s = q.toLowerCase();
  if (c === "ja") return toHiragana(s);
  return (c === "zh" ? s.replace(/u:|v/g, "ü").replace(/[0-5]/g, "") : s)
    .normalize("NFD")
    .replaceAll("đ", "d")
    .replace(/[^\p{Letter}\p{Number}]/gu, "");
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const c = params.get("language") as Lang,
    q = params.get("q")?.trim().normalize() || "";
  if (
    !codes.includes(c) ||
    !q ||
    q.length > 100 ||
    /[\u0000-\u001f%_\\]/.test(q)
  )
    return Response.json([], { status: 400 });
  const k = lookup(c, q);
  const sql =
    "select word,reading,meaning from hidroya.lexicon where language=$1 and (word like $2 or lookup like $3) order by case when word=$4 then 0 when lookup=$5 then 1 when word like $2 then 2 else 3 end,length(word),word limit 24";
  const args = [c, q + "%", k ? k + "%" : "#", q, k];
  try {
    if (process.env.DATABASE_URL)
      return Response.json((await pool().query(sql, args)).rows);
    const { DatabaseSync } = createRequire(process.cwd() + "/package.json")(
      "node:sqlite",
    );
    const db = new DatabaseSync(
      join(process.cwd(), "database", "catalog.sqlite"),
      { readOnly: true },
    );
    try {
      db.exec("pragma case_sensitive_like=on");
      return Response.json(
        db
          .prepare(sql.replace("hidroya.", ""))
          .all(Object.fromEntries(args.map((v, i) => ["$" + (i + 1), v]))),
      );
    } finally {
      db.close();
    }
  } catch {
    return Response.json([], { status: 503 });
  }
}
