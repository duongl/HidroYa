import { createRequire } from "node:module";
import { pool } from "@/server";
import { schoolIndex } from "@/school";

const query = `select l.metadata, i.section, i.content
  from hidroya.school_lessons l join hidroya.school_items i on l.id=i.lesson_id
  where l.material_id='ja-textbook' and l.id=$1 order by i.section,i.position`;

async function read(id: string) {
  if (process.env.DATABASE_URL) return (await pool().query(query, [id])).rows;
  const { DatabaseSync } = createRequire(process.cwd() + "/package.json")(
    "node:sqlite",
  );
  const db = new DatabaseSync("database/catalog.sqlite", { readOnly: true });
  try {
    return db
      .prepare(query.replaceAll("hidroya.", "").replace("$1", "?"))
      .all(id);
  } finally {
    db.close();
  }
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("lesson");
  const info = schoolIndex.find((l) => l.lesson_id === id);
  if (!info) return Response.json({ error: "unknown_lesson" }, { status: 404 });
  try {
    const rows = await read(info.lesson_id);
    const parts: Record<string, { id: string }[]> = {
      vocabulary: [],
      grammar: [],
      dialogues: [],
      reading_passages: [],
      exercises: [],
    };
    for (const r of rows) parts[r.section].push(JSON.parse(r.content));
    if (
      parts.exercises.length !== info.ids.length ||
      parts.exercises.some((q, i) => q.id !== info.ids[i]) ||
      parts.vocabulary.length !== info.words ||
      parts.grammar.length !== info.patterns
    )
      throw Error("Bài học chưa đồng bộ");
    return Response.json(
      { ...JSON.parse(rows[0].metadata), ...parts },
      {
        headers: { "Cache-Control": "public, max-age=60" },
      },
    );
  } catch {
    return Response.json({ error: "school_unavailable" }, { status: 503 });
  }
}
