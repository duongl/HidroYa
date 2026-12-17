import { pool } from "@/server";
import { join } from "node:path";
import { codes } from "@/data";
import { createRequire } from "node:module";

const selectWords =
  "select c.language, v.word,v.sound,v.meaning,v.example,v.translation,v.hint from hidroya.vocabulary v join hidroya.courses c on v.course_id=c.id order by c.language,c.position,v.position";
const selectReview =
  "select r.course_id,r.theme,r.word,l.reading,r.gloss as meaning from hidroya.review_words r join hidroya.courses c on c.id=r.course_id join hidroya.lexicon l on l.language=c.language and l.word=r.word order by r.course_id,r.position";
const selectClips = "select voice_id,phrase,path from hidroya.speech";
const selectSupplement = `select d.line, d.translation
  from hidroya.dialogues d join hidroya.materials m on m.id = d.material_id
  where m.id = 'ja-textbook' and m.kind = 'supplement' and d.course_id is null
  order by d.position`;
type Row = Record<string, string>;

async function readCatalog() {
  if (process.env.DATABASE_URL) {
    const [words, audio, supplement, reviews] = await Promise.all([
      pool().query(selectWords),
      pool().query(selectClips),
      pool().query(selectSupplement),
      pool().query(selectReview),
    ]);
    return {
      source: "postgres",
      reviews: reviews.rows,
      words: words.rows as Row[],
      audio: audio.rows as Row[],
      supplement: supplement.rows as Row[],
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
      reviews: read(selectReview),
      words: read(selectWords),
      audio: read(selectClips),
      supplement: read(selectSupplement),
    };
  } finally {
    db.close();
  }
}

export async function GET() {
  try {
    const { words, audio, source, supplement, reviews } = await readCatalog();
    const catalog = Object.fromEntries(
      codes.map((code) => [code, words.filter((w) => w.language === code)]),
    );
    return Response.json(
      { source, catalog, audio, supplement, reviews },
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  } catch {
    return Response.json({ error: "catalog_unavailable" }, { status: 503 });
  }
}
