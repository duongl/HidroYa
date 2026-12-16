import { NextRequest, NextResponse } from "next/server";
import { identify, origin, pool } from "@/server";
import { ids } from "@/voices";
import { codes, languages, lexicon, skills } from "@/data";

const reply = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const owner = (req: NextRequest) =>
  identify(req.cookies.get("hy_session")?.value);
const items = new Set(codes.flatMap((c) => lexicon(c).map((w) => c + w.word)));
const units = new Set(
  codes.flatMap((c) => languages[c].levels.map((_, i) => c + "-" + i)),
);

export async function GET(req: NextRequest) {
  const uid = await owner(req);
  if (!uid) return reply({}, 401);
  try {
    const db = pool();
    const [book, done, pref] = await Promise.all([
      db.query("select entry_id from hidroya.bookmarks where owner_hash=$1", [
        uid,
      ]),
      db.query(
        "select course_id,skill_id from hidroya.progress where owner_hash=$1",
        [uid],
      ),
      db.query("select vi_voice from hidroya.preferences where owner_hash=$1", [
        uid,
      ]),
    ]);
    return reply({
      bookmarks: book.rows.map((x) => x.entry_id),
      progress: done.rows.map((x) => x.course_id + "-" + x.skill_id),
      voice: pref.rows[0]?.vi_voice,
    });
  } catch {
    return reply({}, 503);
  }
}
export async function POST(req: NextRequest) {
  if (
    req.headers.get("origin") !== origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  const uid = await owner(req);
  if (!uid) return reply({}, 401);
  if (Number(req.headers.get("content-length")) > 2048) return reply({}, 413);
  const change = await req.json().catch(() => null);
  if (!change || typeof change.id !== "string") return reply({}, 400);
  const { id, kind, active, skill } = change;
  try {
    if (kind === "bookmark" && items.has(id) && typeof active === "boolean") {
      await pool().query(
        active
          ? "insert into hidroya.bookmarks(owner_hash,entry_id) values ($1,$2) on conflict do nothing"
          : "delete from hidroya.bookmarks where owner_hash=$1 and entry_id=$2",
        [uid, id],
      );
    } else if (
      kind === "finish" &&
      units.has(id) &&
      Number.isInteger(skill) &&
      skill >= 0 &&
      skill < skills.length
    ) {
      await pool().query(
        "insert into hidroya.progress as p(owner_hash,course_id,skill_id) values ($1,$2,$3) on conflict(owner_hash,course_id,skill_id) do update set completed_at=now(),completions=p.completions+1",
        [uid, id, skill],
      );
    } else if (
      kind === "voice" &&
      id.startsWith("vi-") &&
      ids.some((x) => x === id)
    ) {
      await pool().query(
        "insert into hidroya.preferences(owner_hash,vi_voice) values ($1,$2) on conflict(owner_hash) do update set updated_at=now(),vi_voice=excluded.vi_voice",
        [uid, id],
      );
    } else return reply({}, 400);
    return reply({ ok: true });
  } catch {
    return reply({}, 503);
  }
}
