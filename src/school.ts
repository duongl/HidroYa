import index from "../database/nihongo/index.json" with { type: "json" };

export const schoolIndex = index;
export const schoolKey = (lesson: (typeof index)[number]) =>
  "ja-school-" + lesson.lesson_id;
export const schoolInfo = (key: string) =>
  index.find((l) => schoolKey(l) === key);
export const schoolTotal = index.reduce((n, l) => n + l.ids.length, 0);
export const skillNames = {
  vocabulary: "Từ vựng",
  grammar: "Ngữ pháp",
  listening: "Nghe",
  speaking: "Nói",
  reading: "Đọc",
  writing: "Viết",
  review: "Ôn tập",
};
export type Exercise = {
  id: string;
  skill: keyof typeof skillNames;
  type: string;
  question: string;
  audio_text: string;
  target_text: string;
  options: string[];
  correct_answer: string;
  accepted_answers: string[];
  explanation_vi: string;
  source: string;
  source_page: number | null;
};
type Line = { hiragana: string; romaji: string };
export type SchoolLesson = {
  lesson_number: number;
  title_ja: string;
  title_vi: string;
  objectives: string[];
  missing: number[];
  vocabulary: (Line & {
    id: string;
    word: string;
    meaning_vi: string;
    meaning_zh: string;
    part_of_speech: string;
    example: string;
    example_reading: string;
    translation: string;
    memory_tip: string;
  })[];
  grammar: {
    id: string;
    pattern: string;
    meaning: string;
    structure: string;
    explanation: string;
    examples: (Line & { ja: string; vi: string })[];
    common_mistakes: string[];
  }[];
  dialogues: {
    id: string;
    title: string;
    lines: (Line & { speaker: string; line: string; translation: string })[];
  }[];
  reading_passages: {
    id: string;
    title: string;
    sentences: (Line & { ja: string; translation: string })[];
  }[];
  writing_characters: {
    character: string;
    reading: string;
    meaning_vi: string;
  }[];
  exercises: Exercise[];
};

function normalize(text: string) {
  return text
    .replace(/[①-⑳]/g, "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ab]:/g, "")
    .replace(/[\s。、「」!?.,]/g, "")
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 96));
}

export function matches(q: Exercise, input: string) {
  const value = normalize(input);
  return (
    !!value &&
    [q.correct_answer, ...q.accepted_answers].some(
      (a) => normalize(a) === value,
    )
  );
}

export type Mark = "right" | "wrong" | "self";
export type ResponseState = {
  answer?: string;
  picks?: number[];
  score?: number;
};
export type SchoolState = {
  pos: number;
  marks?: Record<string, Mark>;
  responses?: Record<string, ResponseState>;
};

export function schoolDraft(id: string, d: SchoolState) {
  const lesson = schoolInfo(id);
  if (
    !lesson ||
    !d ||
    !Number.isInteger(d.pos) ||
    d.pos < 0 ||
    d.pos >= lesson.ids.length ||
    !d.marks ||
    typeof d.marks !== "object" ||
    Array.isArray(d.marks) ||
    Object.entries(d.marks).some(
      ([k, v]) =>
        !lesson.ids.includes(k) || !["right", "wrong", "self"].includes(v),
    ) ||
    !d.responses ||
    typeof d.responses !== "object" ||
    Array.isArray(d.responses)
  )
    return null;
  const responses: Record<string, ResponseState> = {};
  for (const [key, entry] of Object.entries(d.responses)) {
    if (
      !lesson.ids.includes(key) ||
      !entry ||
      typeof entry !== "object" ||
      Array.isArray(entry)
    )
      return null;
    const { answer, picks, score } = entry;
    if (
      (answer !== undefined &&
        (typeof answer !== "string" || answer.length > 200)) ||
      (picks !== undefined &&
        (!Array.isArray(picks) ||
          picks.length > 16 ||
          new Set(picks).size !== picks.length ||
          !picks.every((p) => Number.isInteger(p) && p >= 0 && p < 16))) ||
      (score !== undefined &&
        (!Number.isInteger(score) || score < 0 || score > 100))
    )
      return null;
    responses[key] = { answer, picks, score };
  }
  return {
    pos: d.pos,
    marks: d.marks,
    responses,
    done: lesson.ids.every((k) => !!d.marks?.[k]),
  };
}
