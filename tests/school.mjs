import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import {
  schoolIndex,
  schoolKey,
  schoolTotal,
  schoolDraft,
  matches,
  skillNames,
} from "../src/school.ts";

const db = new DatabaseSync("database/catalog.sqlite", { readOnly: true });
const base = process.argv[2];
const strokes = JSON.parse(
  readFileSync("public/strokes/ja.json", "utf8"),
).letters;
const clips = JSON.parse(readFileSync("src/audio.json", "utf8")).ja;
assert.equal(schoolTotal, 112);
assert.equal(schoolIndex.length, 5);
const totals = {};
let fromBook = 0;
for (const info of schoolIndex) {
  const id = info.lesson_id;
  const expected = JSON.parse(
    readFileSync("database/nihongo/" + id + ".json", "utf8"),
  );
  const row = db
    .prepare(
      "select metadata from school_lessons where id=? and material_id='ja-textbook'",
    )
    .get(id);
  const actual = JSON.parse(row.metadata);
  assert(!("notes" in actual));
  for (const section of [
    "vocabulary",
    "grammar",
    "dialogues",
    "reading_passages",
    "exercises",
  ]) {
    actual[section] = db
      .prepare(
        "select id,content from school_items where lesson_id=? and section=? order by position",
      )
      .all(id, section)
      .map((r) => {
        const item = JSON.parse(r.content);
        assert.equal(item.id, r.id);
        return item;
      });
    totals[section] = (totals[section] || 0) + actual[section].length;
  }
  assert.deepEqual(actual, expected);
  for (const item of actual.writing_characters)
    for (const ch of item.character) assert(strokes[ch]?.length, ch);
  const key = schoolKey(info);
  const draft = { pos: 0, marks: {}, responses: {} };
  assert.equal(schoolDraft(key, { ...draft, done: true }).done, false);
  assert.equal(schoolDraft(key, { ...draft, pos: info.ids.length }), null);
  assert.equal(schoolDraft(key, { ...draft, marks: { bogus: "right" } }), null);
  assert.equal(
    schoolDraft(key, {
      ...draft,
      responses: { [info.ids[0]]: { answer: "a".repeat(201) } },
    }),
    null,
  );
  assert.deepEqual(
    new Set(actual.exercises.map((e) => e.skill)),
    new Set(Object.keys(skillNames)),
  );
  for (const e of actual.exercises) {
    assert(e.audio_text && e.question && e.explanation_vi);
    if (["listening", "speaking", "writing"].includes(e.skill))
      assert(clips[e.audio_text], e.id);
    if (e.type === "dictation")
      for (const ch of e.target_text.replaceAll("。", ""))
        assert(strokes[ch]?.length, ch);
    assert(matches(e, e.correct_answer), e.id);
    for (const a of e.accepted_answers) assert(matches(e, a), e.id);
    assert(!matches(e, ""), e.id);
    if (e.source === "textbook") fromBook++;
    else assert.equal(e.source, "ai_generated");
    if (e.type === "multiple_choice")
      assert(e.options.includes(e.correct_answer));
    if (e.type === "sentence_reordering") {
      const parts = [...e.options].sort((a, b) => b.length - a.length);
      let text = e.correct_answer;
      while (parts.length) {
        const n = parts.findIndex((s) => text.startsWith(s));
        assert(n >= 0, e.id + " " + text);
        text = text.slice(parts.splice(n, 1)[0].length);
      }
      assert.equal(text, "。");
    }
    draft.responses[e.id] = { answer: e.correct_answer };
    draft.marks[e.id] = e.skill === "speaking" ? "self" : "right";
  }
  assert.equal(schoolDraft(key, draft).done, true);
  if (base) {
    const res = await fetch(base + "/api/school?lesson=" + id);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), expected);
  }
}
assert.equal(fromBook, 84);
assert.deepEqual(totals, {
  vocabulary: 213,
  grammar: 23,
  dialogues: 7,
  reading_passages: 3,
  exercises: 112,
});
if (base)
  assert.equal(
    (await fetch(base + "/api/school?lesson=lesson-01")).status,
    404,
  );
db.close();
console.log(
  "Đạt kiểm tra bài 2–6, 7 nhóm kỹ năng, đáp án, tiến độ và dữ liệu",
  totals,
);
