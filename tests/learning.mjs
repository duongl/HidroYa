import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { scoreSpeech } from "../src/score.ts";
import { codes, languages } from "../src/data.ts";
for (const [language, target, heard] of [
  ["ja", "桜が咲きました。", "さくらがさきました"],
  ["zh", "这是我的书。", "這是我的書"],
  ["vi", "Xin chào các bạn!", "xin chào các bạn"],
  ["en", "It's a test.", "It’s a test"],
])
  assert.equal(scoreSpeech(target, heard, language).score, 100, language);
assert.equal(scoreSpeech("我想喝水", "", "zh").score, 0);
assert.deepEqual(
  scoreSpeech("I like bread", "I need bread", "en").words.map((w) => w.ok),
  [true, false, true],
);
assert.deepEqual(scoreSpeech("một hai", "một ba hai", "vi").extra, ["ba"]);
const db = new DatabaseSync("database/catalog.sqlite", { readOnly: true });
assert.equal(
  db.prepare("select count(*) n from lexicon").get().n,
  db.prepare("select total from lexicon_release").get().total,
);
for (const name of ["account_access", "checkpoints", "saved_lexicon"])
  assert.equal(db.prepare("select count(*) n from " + name).get().n, 0);
for (const c of codes)
  for (const [index] of languages[c].levels.entries()) {
    const words = db
      .prepare(
        "select word,meaning from review_words r join lexicon l using(word) where r.course_id=? and l.language=?",
      )
      .all(c + "-" + index, c);
    assert.equal(words.length, 6);
    assert.equal(new Set(words.map((w) => w.meaning)).size, 6);
  }
db.close();
if (process.argv[2]) {
  const url = process.argv[2];
  assert.equal((await fetch(url + "/api/admin")).status, 403);
  for (const page of ["ca-nhan", "admin", "nguon-tu-dien", "whisper-worker.js"])
    assert.equal((await fetch(url + "/" + page)).status, 200);
  const catalog = await (await fetch(url + "/api/catalog")).json();
  assert.equal(catalog.reviews.length, 156);
  if (url.startsWith("https://")) assert.equal(catalog.source, "postgres");
  for (const [language, q, word] of [
    ["zh", "hao peng", "好朋友"],
    ["zh", "hao3peng2", "好朋友"],
    ["zh", "hǎo péng", "好朋友"],
    ["ja", "densha", "電車"],
    ["vi", "hoc sinh", "học sinh"],
    ["en", "butterfly", "butterfly"],
  ]) {
    const result = await (
      await fetch(
        url + "/api/dictionary?" + new URLSearchParams({ language, q }),
      )
    ).json();
    assert(
      result.some((w) => w.word === word && w.meaning),
      word,
    );
  }
  console.log(
    catalog.source,
    "· 156 từ theo chủ đề, 4 ngôn ngữ, phân quyền khách đạt",
  );
}
console.log("Đạt kiểm tra bài học, từ điển và so khớp giọng nói");
