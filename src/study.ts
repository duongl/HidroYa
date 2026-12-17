import { languages, skills, type Lang } from "./data";
import { schoolDraft, schoolInfo, type SchoolState } from "./school";
export type Draft = SchoolState & {
  answer?: string;
  score?: number;
  correct?: boolean;
  wrong?: boolean;
  done?: boolean;
  order?: number[];
  answers?: number[];
  choice?: number | null;
  updated?: string;
};
export type Study = {
  bookmarks: string[];
  progress: string[];
  drafts: Record<string, Draft>;
};
export function lessonLabel(id: string) {
  const lesson = schoolInfo(id);
  if (lesson) return "Tiếng Nhật học đường · " + lesson.title_vi;
  if (id === "ja-school") return "Tiếng Nhật học đường";
  const [code, level, skill] = id.split("-");
  const lang = languages[code as Lang];
  return [
    lang.exam || "Tiếng " + lang.name,
    lang.levels[Number(level)],
    "·",
    skill === "review" ? "Ôn từ" : skills[Number(skill)],
  ].join(" ");
}
export function validateDraft(id: string, d: Draft, n: number): Draft | null {
  if (schoolInfo(id)) return schoolDraft(id, d);
  if (!d || !Number.isInteger(d.pos) || d.pos < 0) return null;
  if (id === "ja-school" || id.endsWith("-review")) {
    const valid = (i: number) => Number.isInteger(i) && i >= 0 && i < n;
    if (
      !Array.isArray(d.order) ||
      !Array.isArray(d.answers) ||
      !d.answers.every(valid) ||
      !d.order.every(valid) ||
      d.order.length !== n ||
      new Set(d.order).size !== n ||
      d.pos !== d.answers.length ||
      d.pos > n ||
      !(d.choice === null || valid(d.choice!))
    )
      return null;
    return {
      order: d.order,
      answers: d.answers,
      pos: d.pos,
      choice: d.choice,
      done: d.pos === n,
    };
  }
  if (
    d.pos >= 3 ||
    typeof d.answer !== "string" ||
    d.answer.length > 150 ||
    typeof d.correct !== "boolean"
  )
    return null;
  const score =
    typeof d.score === "number" &&
    Number.isInteger(d.score) &&
    d.score >= 0 &&
    d.score <= 100
      ? d.score
      : undefined;
  return {
    pos: d.pos,
    correct: d.correct,
    wrong: d.wrong === true,
    answer: id.endsWith("-3") ? d.answer : "",
    done: d.pos === 2 && d.correct,
    score: id.endsWith("-1") ? score : undefined,
  };
}
