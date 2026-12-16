import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { codes, languages, lexicon, skills } from "../src/data.ts";
import { alphabets } from "../src/phonetics.ts";
import { nextWord, searchEntries } from "../src/dictionary.ts";
import { soundGlossary } from "../src/sound-words.ts";
import { soundWords, findSoundWord } from "../src/sound-words.ts";
import { poses, guidance, articulation } from "../src/app/articulation.ts";
import { hira, ids } from "../src/voices.ts";
import audio from "../src/audio.json" with { type: "json" };

const labels = (group) => group.items.map((item) => item.label).join("");
assert.equal(labels(alphabets.en[0]), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
assert.equal(labels(alphabets.vi[0]), "AĂÂBCDĐEÊGHIKLMNOÔƠPQRSTUƯVXY");
assert.deepEqual(
  alphabets.vi.map((g) => g.items.length),
  [29, 11, 6],
);
assert.deepEqual(
  alphabets.zh.map((g) => g.items.length),
  [23, 39, 5],
);
assert.equal(alphabets.zh[1].items.filter((s) => s.label === "-i").length, 2);
function checkSuggestions(code, example) {
  const entries = soundWords(code, example);
  assert.equal(
    new Set(entries.map((e) => e.word)).size,
    2,
    code + " " + example,
  );
  for (const entry of entries) {
    assert(entry.word.trim() && entry.meaning.trim());
    if (code !== "vi") assert(entry.reading.trim());
    assert.deepEqual(findSoundWord(code, entry.word), entry);
  }
}
for (const [code, groups] of Object.entries(alphabets)) {
  for (const group of groups)
    for (const item of group.items) checkSuggestions(code, item.example);
}
for (const c of hira.replaceAll(" ", "")) {
  checkSuggestions("ja", c);
  checkSuggestions("ja", String.fromCharCode(c.charCodeAt(0) + 96));
}
assert.equal(findSoundWord("zh", "爬山").meaning, "Leo núi");
assert.equal(findSoundWord("zh", "帮忙").meaning, "Giúp đỡ");
assert.equal(findSoundWord("vi", "BA").word, "ba");
assert.equal(findSoundWord("vi", "bà").word, "bà");
for (const name of ["nasal", "n", "ng", "nh"]) {
  assert.equal(articulation(name, null).nasal, 1);
  assert.equal(articulation(name, 1.6).closure, 0);
}
for (const name of ["closed", "tip", "back", "palatal"]) {
  assert.equal(articulation(name, 0.5).closure, 1);
  assert.equal(articulation(name, 1.65).closure, 0);
}
assert.equal(articulation("lip", null).bite, 1);
assert.equal(articulation("i-open-ng", 2.5).nasal, 0.5);
assert.equal(articulation("i-open-ng", 3).nasal, 1);
for (const id of ids) {
  if (id === "ja") {
    for (const c of hira.replaceAll(" ", "")) {
      assert(audio.ja[c]);
      assert.equal(
        audio.ja[c],
        audio.ja[String.fromCharCode(c.charCodeAt(0) + 96)],
      );
    }
    continue;
  }
  for (const group of alphabets[id.slice(0, 2)]) {
    for (const item of group.items) {
      assert(audio[id][item.audio], id + " " + item.label);
      for (const key of item.pose.split("-")) assert(poses[key], key);
      for (const t of [null, 0, 0.25, 0.8, 1.3, 2.1, 4]) {
        const frame = articulation(item.pose, t);
        assert(frame.pose.every(Number.isFinite), item.pose);
        if (t === null || t === 4) assert(frame.done);
      }
      assert.doesNotMatch(guidance(item.pose), /undefined/);
    }
  }
}
assert.equal(codes.length, 4);
for (const [code, term, word] of [
  ["ja", "sakura", "桜"],
  ["zh", "pashan", "爬山"],
  ["vi", "bà", "bà"],
  ["en", "BALL", "ball"],
]) {
  const entries = [...lexicon(code), ...soundGlossary(code)];
  assert.equal(searchEntries(entries, term)[0].word, word);
}
for (const i of [0, 1, 2]) {
  const j = nextWord(3, i);
  assert(j >= 0 && j < 3 && j !== i);
}
assert.equal(skills.length, 4);
for (const code of codes) {
  const course = languages[code],
    words = lexicon(code);
  assert.equal(words.length, course.levels.length * 3);
  assert.equal(new Set(words.map((w) => w.word)).size, words.length);
  assert(existsSync("public/" + code + ".webp"));
  assert.equal(course.words.split(" ").length, 4);
  for (const w of words)
    assert(
      Object.values(w).every(
        (v) => typeof v === "string" && v.trim().length > 0,
      ),
    );
  console.log(code, course.levels.length, "groups", words.length, "entries");
}

import { recognizer, latin } from "../src/ink.ts";
import { readFileSync } from "node:fs";
for (const [term, word] of [
  ["ni3hao3", "你好"],
  ["nǐhǎo", "你好"],
  ["NI HAO", "你好"],
  ["pa2 shan1", "爬山"],
  ["xiao4lv4", "效率"],
  ["xiao4lu:4", "效率"],
]) {
  const entries = [...lexicon("zh"), ...soundGlossary("zh")];
  assert.equal(searchEntries(entries, term, "zh")[0].word, word);
}
for (const id of ids)
  for (const entry of soundGlossary(id.slice(0, 2)))
    assert(audio[id][entry.word], id + entry.word);
for (const code of ["ja", "zh"]) {
  const { letters } = JSON.parse(
    readFileSync("public/strokes/" + code + ".json", "utf8"),
  );
  const recognize = recognizer(letters);
  for (const { word } of lexicon(code))
    for (const c of word) {
      assert(letters[c]?.length, c);
      const scaled = letters[c].map((line) =>
        line.map(([x, y]) => [x * 0.8 + 3, y * 0.8 + 7]),
      );
      assert.equal(recognize(scaled)[0], c);
    }
}
for (const ch of Object.keys(latin))
  assert.equal(recognizer(latin)(latin[ch])[0], ch);
