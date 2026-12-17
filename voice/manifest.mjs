import { lexicon, languages } from "../src/data.ts";
import { ids, voices, chat, hira } from "../src/voices.ts";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { schoolIndex } from "../src/school.ts";
import {alphabets} from '../src/phonetics.ts'
import {soundGlossary} from '../src/sound-words.ts'
const script = {},
  manifest = {};
for (const id of ids) {
  const lang = id.slice(0, 2),
    rows = (script[id] = []),
    lookup = (manifest[id] = {});
  function add(text, spoken = text, kind = "line") {
    if (lookup[text]) return;
    const name = createHash("sha256")
      .update(id + "|" + spoken)
      .digest("hex")
      .slice(0, 16);
    lookup[text] = "/audio/" + id + "/" + name + ".mp3";
    rows.push({ text, spoken, kind, name });
  }
  add(voices[id].demo);
  for (const w of lexicon(lang)) {
    add(w.word, lang === "ja" ? w.sound.split(" · ")[0] : w.word, "word");
    add(w.example);
  }
  if (lang === "ja") {
    chat.forEach(([line]) => add(line));
    for (const c of hira.replaceAll(" ", "")) {
      add(c, c === "を" ? "お" : c, "kana");
      lookup[String.fromCharCode(c.charCodeAt(0) + 96)] = lookup[c];
    }
  }
  add(
    languages[lang].sound,
    lang === "zh" ? "啊" : languages[lang].sound,
    "word",
  );
  for(const group of alphabets[lang]??[])for(const item of group.items)add(item.audio,item.audio,"alphabet")
  for(const entry of soundGlossary(lang))
    add(entry.word,lang==="ja"?entry.reading:entry.word,"word");
  if (lang === "ja") {
    for (const {lesson_id} of schoolIndex) {
      const lesson = JSON.parse(readFileSync("database/nihongo/" + lesson_id + ".json", "utf8"));
      for (const e of lesson.exercises)
        if (["listening", "speaking", "writing"].includes(e.skill))
          add(e.audio_text);
    }
  }
}
writeFileSync("voice/script.json", JSON.stringify(script, null, 2) + "\n");
writeFileSync("src/audio.json", JSON.stringify(manifest, null, 2) + "\n");
