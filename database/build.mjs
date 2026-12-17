// Rebuild the cumulative SQL Editor script and a testable offline mirror from the same rows.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { mkdirSync, renameSync, unlinkSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import {
  codes,
  japaneseBook,
  languages,
  lexicon,
  skills,
} from "../src/data.ts";
import { chat, voices, ids, hira } from "../src/voices.ts";
import { soundGlossary } from "../src/sound-words.ts";
const audio = JSON.parse(readFileSync("src/audio.json", "utf8"));
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
const dict = gunzipSync(readFileSync("database/lexicon.jsonl.gz")).toString(
  "utf8",
);

const tables = {
  account_access:
    "owner_hash text primary key references profiles(owner_hash) on delete cascade, role text not null default 'student' check(role in ('admin','student')), locked integer not null default 0 check(locked in (0,1)), check(role <> 'admin' or locked=0)",
  checkpoints:
    "owner_hash text not null references profiles(owner_hash) on delete cascade, lesson text not null, state text not null, updated_at timestamptz not null default current_timestamp, primary key(owner_hash, lesson)",
  languages:
    "code text primary key, title text not null, native_name text not null, locale text not null, exam text not null, sound text not null, tip text not null",
  lexicon:
    "language text not null references languages(code), word text not null, reading text not null, meaning text not null, lookup text not null, primary key(language,word)",
  lexicon_release:
    "id integer primary key, digest text not null, total integer not null",
  saved_lexicon:
    "owner_hash text not null references profiles(owner_hash) on delete cascade, language text not null, word text not null, foreign key(language,word) references lexicon(language,word), primary key(owner_hash,language,word)",
  courses:
    "id text primary key, language text not null references languages(code), position integer not null check(position>=0), label text not null, unique(language,position)",
  review_words:
    "id text primary key, course_id text not null references courses(id), position integer not null, theme text not null, word text not null, gloss text not null, unique(course_id,position)",
  skills: "id integer primary key, title text not null",
  vocabulary:
    "id text primary key, course_id text not null references courses(id), position integer not null check(position>=0), word text not null, sound text not null, meaning text not null, example text not null, translation text not null, hint text not null, unique(course_id,position)",
  exercises:
    "id text primary key, entry_id text not null references vocabulary(id), skill_id integer not null references skills(id), unique(entry_id,skill_id)",
  materials:
    "id text primary key, language text not null references languages(code), title text not null, kind text not null, url text not null",
  school_lessons:
    "id text primary key, material_id text not null references materials(id), number integer not null, metadata text not null, unique(material_id,number)",
  school_items:
    "id text primary key, lesson_id text not null references school_lessons(id), section text not null, position integer not null, content text not null",
  dialogues:
    "id text primary key, course_id text references courses(id), material_id text references materials(id), position integer not null, line text not null, translation text not null, constraint dialogues_one_source check ((course_id is null) <> (material_id is null))",
  kana: "symbol text primary key, parallel_form text not null, position integer not null",
  voices:
    "id text primary key, language text not null references languages(code), title text not null, engine text not null, sample_text text not null, revision integer not null",
  speech:
    "voice_id text not null references voices(id), phrase text not null, path text not null, primary key(voice_id,phrase)",
  bookmarks:
    "owner_hash text not null references profiles(owner_hash) on delete cascade, entry_id text not null references vocabulary(id), created_at timestamptz not null default current_timestamp, primary key(owner_hash,entry_id)",
  glossary:
    "id text primary key, language text not null references languages(code), word text not null, reading text not null, meaning text not null, unique(language,word)",
  saved_glossary:
    "owner_hash text not null references profiles(owner_hash) on delete cascade, entry_id text not null references glossary(id), created_at timestamptz not null default current_timestamp, primary key(owner_hash,entry_id)",
  progress:
    "owner_hash text not null references profiles(owner_hash) on delete cascade, course_id text not null references courses(id), skill_id integer not null references skills(id), completions integer not null default 1 check(completions>0), completed_at timestamptz not null default current_timestamp, primary key(owner_hash,course_id,skill_id)",
  preferences:
    "owner_hash text primary key references profiles(owner_hash) on delete cascade, vi_voice text not null references voices(id) check(vi_voice in ('vi-north','vi-central','vi-south')), updated_at timestamptz not null default current_timestamp",
};
const rows = Object.fromEntries(Object.keys(tables).map((k) => [k, []]));
const reviews = JSON.parse(readFileSync("database/review.json", "utf8"));
const definitions = new Map();
for (const { code, level, theme, words } of reviews) {
  const course_id = code + "-" + level;
  if (words.length !== 6 || !languages[code].levels[level])
    throw Error(course_id);
  words.forEach(([word, gloss], position) => {
    rows.review_words.push({
      id: course_id + "-" + position,
      course_id,
      position,
      theme,
      word,
      gloss,
    });
    definitions.set(code + word, gloss);
  });
}
const dictionary = dict
  .trimEnd()
  .split("\n")
  .map((line) => {
    const row = JSON.parse(line),
      key = row[0] + row[1];
    if (definitions.has(key)) {
      row[3] = definitions.get(key);
      definitions.delete(key);
      return JSON.stringify(row);
    }
    return line;
  });
if (definitions.size) throw Error("Thiếu từ trong từ điển");
const digest = createHash("sha256").update(dictionary.join("\n")).digest("hex");
skills.forEach((s, id) => rows.skills.push({ id, title: s }));
for (const code of codes) {
  const l = languages[code];
  for (const entry of soundGlossary(code))
    if (!lexicon(code).some((w) => w.word === entry.word))
      rows.glossary.push({ id: code + entry.word, language: code, ...entry });
  rows.languages.push({
    code,
    title: "Tiếng " + l.name,
    native_name: l.native,
    locale: l.voice,
    exam: l.exam,
    sound: l.sound,
    tip: l.tip,
  });
  l.levels.forEach((label, position) =>
    rows.courses.push({
      id: code + "-" + position,
      language: code,
      position,
      label,
    }),
  );
  lexicon(code).forEach((w, i) => {
    const id = code + w.word;
    rows.vocabulary.push({
      id,
      course_id: code + "-" + Math.floor(i / 3),
      position: i % 3,
      ...w,
    });
    skills.forEach((s, skill_id) =>
      rows.exercises.push({ id: id + "-" + skill_id, entry_id: id, skill_id }),
    );
  });
  for (const [kind, title, url] of [
    ["exam", l.res, l.resource],
    ["video", "Phát âm", "https://www.youtube.com/watch?v=" + l.video],
    ["dictionary", l.dict, l.url],
  ])
    rows.materials.push({
      id: code + "-" + kind,
      language: code,
      title,
      kind,
      url,
    });
}
rows.materials.push(
  {
    id: "en-toeic",
    language: "en",
    title: "Đề mẫu TOEIC",
    kind: "exam",
    url: "https://www.ets.org/toeic/test-takers/prepare.html",
  },
  {
    id: "zh-advanced",
    language: "zh",
    title: "HSK 7–9",
    kind: "exam",
    url: "https://admin.chinesetest.cn/userfiles/file/HSK/level7-9/HSK7-9.pdf",
  },
  japaneseBook,
);
const school = JSON.parse(readFileSync("database/nihongo/index.json", "utf8"));
for (const entry of school) {
  const id = entry.lesson_id;
  const lesson = JSON.parse(
    readFileSync("database/nihongo/" + id + ".json", "utf8"),
  );
  const {
    vocabulary,
    grammar,
    dialogues,
    reading_passages,
    exercises,
    ...metadata
  } = lesson;
  assert.equal(metadata.book_id, "nihongo-daisuki-1");
  assert.equal(metadata.category, "supplement");
  assert.equal(metadata.language, "ja");
  assert.deepEqual(entry, {
    lesson_id: metadata.lesson_id,
    lesson_number: metadata.lesson_number,
    title_vi: metadata.title_vi,
    title_ja: metadata.title_ja,
    words: vocabulary.length,
    patterns: grammar.length,
    ids: exercises.map((e) => e.id),
  });
  rows.school_lessons.push({
    id,
    material_id: japaneseBook.id,
    number: entry.lesson_number,
    metadata: JSON.stringify(metadata),
  });
  for (const [section, items] of Object.entries({
    vocabulary,
    grammar,
    dialogues,
    reading_passages,
    exercises,
  })) {
    items.forEach((item, position) => {
      assert.match(item.id, /^L\d{2}-[VGDER]\d{3}$/);
      rows.school_items.push({
        id: item.id,
        lesson_id: id,
        section,
        position,
        content: JSON.stringify(item),
      });
    });
  }
}
chat.forEach(([line, translation], position) =>
  rows.dialogues.push({
    // Giữ khóa cũ khi chuyển các câu từ N5 sang tài liệu bổ sung.
    id: "ja-0-" + position,
    course_id: null,
    material_id: japaneseBook.id,
    position,
    line,
    translation,
  }),
);
Array.from(hira).forEach((symbol, position) => {
  if (symbol !== " ")
    rows.kana.push({
      symbol,
      parallel_form: String.fromCharCode(symbol.charCodeAt(0) + 96),
      position,
    });
});
for (const id of ids) {
  rows.voices.push({
    id,
    language: id.slice(0, 2),
    title: voices[id].title,
    engine: "OmniVoice",
    sample_text: voices[id].demo,
    revision: 1,
  });
  for (const [phrase, path] of Object.entries(audio[id]))
    rows.speech.push({ voice_id: id, phrase, path });
}
const nameList = ["profiles", ...Object.keys(tables)];
function quote(x) {
  if (x === null) return "null";
  return typeof x === "number"
    ? String(x)
    : "'" + x.replaceAll("'", "''") + "'";
}
function schema(pg) {
  const prefix = pg ? "hidroya." : "";
  let lines = [
    "-- HidroYa • Tạo bằng node database/build.mjs. Chạy lại toàn bộ để cập nhật.",
    "begin;",
  ];
  if (pg)
    lines.push(
      "create schema if not exists hidroya;",
      "revoke all on schema hidroya from public;",
      "set local standard_conforming_strings=on;",
      "set local search_path to pg_catalog, hidroya;",
    );
  lines.push(
    "create table if not exists " +
      prefix +
      "profiles (owner_hash text primary key, encrypted_profile text not null, created_at timestamptz not null default current_timestamp" +
      (pg
        ? ""
        : ", updated_at timestamptz not null default current_timestamp") +
      ");",
  );
  if (pg)
    lines.push(
      "alter table hidroya.profiles add column if not exists updated_at timestamptz not null default current_timestamp;",
    );
  for (const [table, body] of Object.entries(tables)) {
    lines.push(
      "create table if not exists " +
        prefix +
        table +
        " (\n  " +
        body.replace(/references /g, "references " + prefix) +
        (table === "lexicon" && !pg ? "\n) without rowid;" : "\n);"),
    );
  }
  if (pg)
    lines.push(
      `-- Mỗi câu thuộc một cấp độ hoặc một tài liệu riêng. Giữ nguyên các câu đã có.
alter table hidroya.dialogues add column if not exists material_id text references hidroya.materials(id);
alter table hidroya.dialogues alter column course_id drop not null;
do $migration$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'hidroya.dialogues'::regclass and conname = 'dialogues_one_source') then
    alter table hidroya.dialogues add constraint dialogues_one_source check ((course_id is null) <> (material_id is null));
  end if;
end;
$migration$;`,
    );
  for (const [table, data] of Object.entries(rows)) {
    if (!data.length) continue;
    const cols = Object.keys(data[0]),
      keys = cols.slice(0, table === "speech" ? 2 : 1);
    lines.push(
      "insert into " +
        prefix +
        table +
        " (" +
        cols.join(",") +
        ") values\n" +
        data
          .map((row) => "(" + cols.map((k) => quote(row[k])).join(",") + ")")
          .join(",\n") +
        "\non conflict (" +
        keys.join(",") +
        ") do update set " +
        cols
          .slice(keys.length)
          .map((k) => k + "=excluded." + k)
          .join(", ") +
        (pg
          ? "\nwhere " +
            cols
              .slice(keys.length)
              .map((k) => table + "." + k + " is distinct from excluded." + k)
              .join(" or ")
          : "") +
        ";",
    );
  }
  if (pg)
    for (const name of nameList)
      lines.push(
        "alter table hidroya." + name + " enable row level security;",
        "revoke all on table hidroya." + name + " from public;",
      );
  if (pg)
    lines.push(`do $roles$
begin
  if exists(select from pg_roles where rolname='anon') then
    revoke all on schema hidroya from anon;
    revoke all on all tables in schema hidroya from anon;
  end if;
  if exists(select from pg_roles where rolname='authenticated') then
    revoke all on schema hidroya from authenticated;
    revoke all on all tables in schema hidroya from authenticated;
  end if;
end;
$roles$;`);
  lines.push(
    "-- Từ điển rút gọn · Xem nguồn và giấy phép trong README.md",
    "-- CC-CEDICT (MDBG), Wiktionary tiếng Việt qua Kaikki, JMdict (EDRDG)",
    "-- https://creativecommons.org/licenses/by-sa/4.0/",
  );
  if (pg) {
    lines.push("-- DICT " + digest + " " + dictionary.length);
    for (let i = 0; i < dictionary.length; i += 3000) {
      const values = dictionary
        .slice(i, i + 3000)
        .map((line) => "(" + JSON.parse(line).map(quote).join(",") + ")");
      lines.push(
        "insert into hidroya.lexicon(language,word,reading,meaning,lookup) values\n" +
          values.join(",\n") +
          "\non conflict(language,word) do update set reading=excluded.reading,meaning=excluded.meaning,lookup=excluded.lookup where (lexicon.reading,lexicon.meaning,lexicon.lookup) is distinct from (excluded.reading,excluded.meaning,excluded.lookup);",
      );
    }
    lines.push(
      `insert into hidroya.lexicon_release values (1,'${digest}',${dictionary.length}) on conflict(id) do update set digest=excluded.digest,total=excluded.total where lexicon_release.digest<>excluded.digest;`,
      "-- END DICT",
    );
  }
  lines.push(
    "create index if not exists lexicon_lookup on " +
      prefix +
      "lexicon(language,lookup" +
      (pg ? " text_pattern_ops" : "") +
      ");",
  );
  if (pg)
    lines.push(
      "create index if not exists lexicon_word on hidroya.lexicon(language,word text_pattern_ops);",
    );
  lines.push("commit;", "");
  return lines.join("\n");
}
const sql = schema(true);
mkdirSync("tmp", { recursive: true });
const sqlFile = "tmp/schema-" + process.pid + ".sql";
if (
  !existsSync("database/schema.sql") ||
  readFileSync("database/schema.sql", "utf8") !== sql
) {
  writeFileSync(sqlFile, sql);
  renameSync(sqlFile, "database/schema.sql");
}
const db = new DatabaseSync(":memory:");
db.exec("pragma foreign_keys=on");
db.exec(schema(false));
db.exec(schema(false));
db.exec("begin");
const insertWord = db.prepare("insert into lexicon values (?,?,?,?,?)");
for (const line of dictionary) insertWord.run(...JSON.parse(line));
db.prepare("insert into lexicon_release values (1,?,?)").run(
  digest,
  dictionary.length,
);
db.exec("commit");
if (db.prepare("pragma foreign_key_check").all().length)
  throw Error("Foreign keys");
for (const [t, d] of Object.entries(rows)) {
  const count = db.prepare("select count(*) n from " + t).get().n;
  if (
    count !==
    (t === "lexicon"
      ? dictionary.length
      : t === "lexicon_release"
        ? 1
        : d.length)
  )
    throw Error(t);
  console.log(t, count);
}
mkdirSync("tmp", { recursive: true });
db.exec("vacuum into 'tmp/catalog-" + process.pid + ".sqlite'");
const file = "tmp/catalog-" + process.pid + ".sqlite";
db.close();
if (
  !existsSync("database/catalog.sqlite") ||
  !readFileSync("database/catalog.sqlite").equals(readFileSync(file))
)
  renameSync(file, "database/catalog.sqlite");
else unlinkSync(file);
