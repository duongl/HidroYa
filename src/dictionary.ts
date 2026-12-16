import type { Word } from "./data";
import type { Gloss } from "./sound-words";

export type Entry = Gloss | Word;

export function readingOf(entry: Entry) {
  return "sound" in entry ? entry.sound : entry.reading;
}

const fold = (s: string) => s.normalize("NFC").toLowerCase().trim();
// Chỉ bỏ dấu thanh trên chữ Latin. Giữ dấu đục của kana và dấu hai chấm của ü.
function loose(s: string) {
  return fold(s)
    .normalize("NFD")
    .replace(/[\u0300-\u0304\u0306\u0309\u030c\u031b\u0323]/g, "")
    .replaceAll("đ", "d")
    .normalize("NFC");
}

function pinyin(value: string) {
  const normalized = fold(value).replace(/u:|v/g, "ü").normalize("NFD");
  const tones = Array.from(normalized, (c) => {
    const mark = "\u0304\u0301\u030c\u0300".indexOf(c);
    return mark >= 0 ? String(mark + 1) : /[1-4]/.test(c) ? c : "";
  }).join("");
  return { letters: loose(normalized).replace(/[\s'’0-5-]/g, ""), tones };
}

export function searchEntries(
  entries: Entry[],
  term: string,
  language?: string,
) {
  const key = fold(term),
    query = loose(key),
    py = language === "zh" ? pinyin(key) : null;
  if (!query) return [];
  return entries
    .map((entry) => {
      const word = fold(entry.word);
      const fields = [
        word,
        readingOf(entry),
        entry.meaning,
        ...("example" in entry ? [entry.example] : []),
      ];
      const strings = fields.map(loose);
      const reading = py?.letters ? pinyin(readingOf(entry)) : null;
      const exact = reading && reading.letters === py?.letters;
      const score =
        word === key
          ? 0
          : exact && py?.tones === reading.tones
            ? 0.5
            : word.startsWith(key)
              ? 1
              : exact || strings.includes(query)
                ? 2
                : (reading && py && reading.letters.startsWith(py.letters)) ||
                    strings.some((x) => x.startsWith(query))
                  ? 3
                  : (reading && py && reading.letters.includes(py.letters)) ||
                      strings.some((x) => x.includes(query))
                    ? 4
                    : 5;
      return { entry, score };
    })
    .filter((x) => x.score < 5)
    .sort((a, b) => a.score - b.score)
    .map((x) => x.entry);
}

export function nextWord(size: number, previous: number | null) {
  if (size <= 1) return 0;
  if (previous === null || previous < 0 || previous >= size)
    return Math.floor(Math.random() * size);
  return (previous + 1 + Math.floor(Math.random() * (size - 1))) % size;
}
