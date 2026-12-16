import { pool } from "@/server";
import { join } from "node:path";
import { codes } from "@/data";
import { createRequire } from "node:module";

const selectWords =
  "select c.language, v.word,v.sound,v.meaning,v.example,v.translation,v.hint from hidroya.vocabulary v join hidroya.courses c on v.course_id=c.id order by c.language,c.position,v.position";
const selectClips = "select voice_id,phrase,path from hidroya.speech";
type Row = Record<string, string>;

async function readCatalog() {
  if (process.env.DATABASE_URL) {
    const [words, audio] = await Promise.all([
      pool().query(selectWords),
      pool().query(selectClips),
    ]);
    return {
      source: "postgres",
      words: words.rows as Row[],
      audio: audio.rows as Row[],
    };
  }
  // Node 24 built-in. Read-only guest catalog, never a store for private user data.
  const { DatabaseSync } = createRequire(process.cwd() + "/package.json")(
    "node:sqlite",
  );
  const db = new DatabaseSync(
    join(process.cwd(), "database", "catalog.sqlite"),
    { readOnly: true },
  );
  try {
    const read = (q: string) =>
      db.prepare(q.replaceAll("hidroya.", "")).all() as Row[];
    return {
      source: "sqlite",
      words: read(selectWords),
      audio: read(selectClips),
    };
  } finally {
    db.close();
  }
}

export async function GET() {
  try {
    const { words, audio, source } = await readCatalog();
    const catalog = Object.fromEntries(
      codes.map((code) => [code, words.filter((w) => w.language === code)]),
    );
    return Response.json(
      { source, catalog, audio },
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  } catch {
    return Response.json({ error: "catalog_unavailable" }, { status: 503 });
  }
}
