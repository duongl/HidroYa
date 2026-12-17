import { NextRequest, NextResponse } from "next/server";
import { validateDraft } from "@/study";
import { schoolInfo } from "@/school";
import { chat } from "@/voices";
import { access, origin, pool } from "@/server";
import { ids } from "@/voices";
import { codes, languages, lexicon, skills } from "@/data";
import { soundGlossary } from "@/sound-words";

const reply = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const owner = (req: NextRequest) =>
  access(req.cookies.get("hy_session")?.value).then((a) => a?.id);
const items = new Set(codes.flatMap((c) => lexicon(c).map((w) => c + w.word)));
const extra = new Set(
  codes.flatMap((c) => soundGlossary(c).map((w) => c + w.word)),
);
const units = new Set(
  codes.flatMap((c) => languages[c].levels.map((_, i) => c + "-" + i)),
);

export async function GET(req: NextRequest) {
  const uid = await owner(req);
  if (!uid) return reply({}, 401);
  try {
    const db = pool();
    const [book, done, pref, drafts, words] = await Promise.all([
      db.query(
        "select entry_id from hidroya.bookmarks where owner_hash=$1 union select entry_id from hidroya.saved_glossary where owner_hash=$1",
        [uid],
      ),
      db.query(
        "select course_id,skill_id from hidroya.progress where owner_hash=$1",
        [uid],
      ),
      db.query("select vi_voice from hidroya.preferences where owner_hash=$1", [
        uid,
      ]),
      db.query(
        "select lesson,state,updated_at from hidroya.checkpoints where owner_hash=$1 order by updated_at desc",
        [uid],
      ),
      db.query(
        "select language,word,reading,meaning from hidroya.saved_lexicon join hidroya.lexicon using(language,word) where owner_hash=$1",
        [uid],
      ),
    ]);
    return reply({
      drafts: Object.fromEntries(
        drafts.rows.map((r) => [
          r.lesson,
          { ...JSON.parse(r.state), updated: r.updated_at },
        ]),
      ),
      words: words.rows,
      bookmarks: [
        ...book.rows.map((x) => x.entry_id),
        ...words.rows.map((x) => x.language + x.word),
      ],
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
  if (Number(req.headers.get("content-length")) > 32768) return reply({}, 413);
  const change = await req.json().catch(() => null);
  if (change?.kind === "import") {
    const entries = change.entries;
    if (
      !Array.isArray(entries) ||
      entries.length > 1000 ||
      !entries.every((id) => typeof id === "string" && id.length <= 102)
    )
      return reply({}, 400);
    try {
      await pool().query(
        `with saved as (
          insert into hidroya.bookmarks(owner_hash,entry_id)
          select $1,id from hidroya.vocabulary where id=any($2::text[]) on conflict do nothing
        ), extended as (
          insert into hidroya.saved_lexicon(owner_hash,language,word)
          select $1,l.language,l.word from unnest($3::text[]) x(id) join hidroya.lexicon l on l.language=left(x.id,2) and l.word=substr(x.id,3) on conflict do nothing
        )
        insert into hidroya.saved_glossary(owner_hash,entry_id)
        select $1,id from hidroya.glossary where id=any($2::text[]) on conflict do nothing`,
        [
          uid,
          entries,
          entries.filter((id) => !items.has(id) && !extra.has(id)),
        ],
      );
      return reply({ ok: true });
    } catch {
      return reply({}, 503);
    }
  }
  if (!change || typeof change.id !== "string") return reply({}, 400);
  const { id, kind, active, skill } = change;
  try {
    if (kind === "checkpoint" || kind === "reset") {
      const review = id.endsWith("-review") && units.has(id.slice(0, -7));
      const separate = review || id === "ja-school" || !!schoolInfo(id);
      const course = id.slice(0, -2),
        index = Number(id.slice(-1));
      if (!separate && (!units.has(course) || !/-[0-3]$/.test(id)))
        return reply({}, 400);
      if (kind === "reset") {
        await pool().query(
          `with removed as (delete from hidroya.checkpoints where owner_hash=$1 and lesson=$2)
          delete from hidroya.progress where owner_hash=$1 and course_id=$3 and skill_id=$4`,
          [uid, id, course, separate ? null : index],
        );
      } else {
        const state = validateDraft(id, change.state, review ? 6 : chat.length);
        if (!state) return reply({}, 400);
        await pool().query(
          `with saved as (
           insert into hidroya.checkpoints as c(owner_hash,lesson,state) values ($1,$2,$3)
           on conflict(owner_hash,lesson) do update set state=excluded.state,updated_at=now() where c.state<>excluded.state returning lesson)
           insert into hidroya.progress as p(owner_hash,course_id,skill_id)
           select $1,$4,$5 from saved where $6::boolean
           on conflict(owner_hash,course_id,skill_id) do update set completed_at=now(),completions=p.completions+1`,
          [
            uid,
            id,
            JSON.stringify(state),
            course,
            separate ? null : index,
            !!state.done && !separate,
          ],
        );
      }
    } else if (
      kind === "bookmark" &&
      typeof active === "boolean" &&
      !items.has(id) &&
      !extra.has(id) &&
      id.length <= 102
    ) {
      const result = await pool().query(
        active
          ? "insert into hidroya.saved_lexicon(owner_hash,language,word) select $1,language,word from hidroya.lexicon where language=$2 and word=$3 on conflict do nothing"
          : "delete from hidroya.saved_lexicon where owner_hash=$1 and language=$2 and word=$3",
        [uid, id.slice(0, 2), id.slice(2)],
      );
      if (active && !result.rowCount) return reply({}, 409);
    } else if (
      kind === "bookmark" &&
      (items.has(id) || extra.has(id)) &&
      typeof active === "boolean"
    ) {
      const table = items.has(id)
        ? "hidroya.bookmarks"
        : "hidroya.saved_glossary";
      await pool().query(
        active
          ? "insert into " +
              table +
              "(owner_hash,entry_id) values ($1,$2) on conflict do nothing"
          : "delete from " + table + " where owner_hash=$1 and entry_id=$2",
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
