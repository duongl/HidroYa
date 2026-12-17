import { useState, useEffect, useRef } from "react";
import {
  BookOpenText,
  ChevronRight,
  Headphones,
  RotateCcw,
  Volume2,
  ArrowRight,
  Check,
  Undo2,
} from "lucide-react";
import { japaneseBook } from "@/data";
import type { Draft } from "@/study";
import {
  schoolIndex,
  schoolInfo,
  schoolKey,
  schoolDraft,
  skillNames,
  matches,
  type SchoolLesson,
  type Exercise,
  type Mark,
  type ResponseState,
} from "@/school";
import { listen, stopVoice } from "./player";
import { Recorder } from "./practice";
import { WritingPad } from "./writing-pad";
import "./school.css";

export function SchoolMenu({
  drafts,
  select,
}: {
  drafts: Record<string, Draft>;
  select: (id: string) => void;
}) {
  return (
    <div className="school-menu">
      <div className="school-banner">
        <BookOpenText size={30} />
        <div>
          <a href={japaneseBook.url} target="_blank" rel="noreferrer" lang="ja">
            {japaneseBook.title} ↗
          </a>
          <small>Bài 2–6 · Tiến độ riêng với JLPT</small>
        </div>
      </div>
      {schoolIndex.map((l) => {
        const key = schoolKey(l),
          d = drafts[key];
        return (
          <button key={key} className="list" onClick={() => select(key)}>
            <b>{String(l.lesson_number).padStart(2, "0")}</b>
            <span>
              <strong lang="ja">{l.title_ja.replace(/^第\d+課\s*/, "")}</strong>
              <small>{l.title_vi.replace(/^Bài \d+: /, "")}</small>
              <span className="school-meta">
                {l.words} từ · {l.patterns} mẫu câu · {l.ids.length} bài tập
                {d &&
                  (d.done
                    ? " · Đã xong"
                    : " · Đã làm " +
                      Object.keys(d.marks || {}).length +
                      "/" +
                      l.ids.length)}
              </span>
            </span>
            <ChevronRight />
          </button>
        );
      })}
      <button className="list" onClick={() => select("ja-school")}>
        <Headphones size={21} />
        <span>
          Gặp bạn ở trường
          <small>
            HidroYa · Nghe hội thoại · 4 câu{" "}
            {drafts["ja-school"]?.done && "· Đã xong"}
          </small>
        </span>
        <ChevronRight />
      </button>
      <small>Chưa có bài 1. Xem các trang còn thiếu trong từng bài.</small>
    </div>
  );
}

function Play({ text, label }: { text: string; label?: string }) {
  return (
    <button
      type="button"
      className={label ? "secondary" : "round accent"}
      aria-label={label || "Nghe " + text}
      onClick={() => listen(text, "ja-JP")}
    >
      <Volume2 size={17} />
      {label}
    </button>
  );
}
function Example({
  text,
  reading,
  translation,
  who,
}: {
  text: string;
  reading: string;
  translation: string;
  who?: string;
}) {
  return (
    <div className="school-example">
      <div>
        <span lang="ja">
          {who && <strong>{who}　</strong>}
          {text}
        </span>
        <Play text={text} />
      </div>
      <small>{reading}</small>
      {translation}
    </div>
  );
}
function Words({ lesson }: { lesson: SchoolLesson }) {
  const [filter, setFilter] = useState("");
  const words = lesson.vocabulary.filter((w) =>
    [w.word, w.hiragana, w.romaji, w.meaning_vi]
      .join(" ")
      .toLowerCase()
      .includes(filter.toLowerCase().trim()),
  );
  return (
    <>
      <input
        type="search"
        className="school-input"
        aria-label="Tìm từ trong bài"
        placeholder={"Tìm trong " + lesson.vocabulary.length + " từ của bài…"}
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      />
      {!words.length && <p>Không tìm thấy từ trong bài này.</p>}
      {words.map((w) => (
        <article key={w.id} className="school-card">
          <div className="school-line">
            <strong lang="ja">{w.word}</strong>
            <Play text={w.word.replace(/～|〔.*〕/g, "")} />
            <small>{w.part_of_speech}</small>
          </div>
          <small>
            {w.hiragana} · {w.romaji}
          </small>
          {w.meaning_vi}
          <details>
            <summary>Ví dụ và mẹo nhớ</summary>
            <Example
              text={w.example}
              reading={w.example_reading}
              translation={w.translation}
            />
            <p>{w.memory_tip}</p>
            <small>Tiếng Trung · {w.meaning_zh}</small>
          </details>
        </article>
      ))}
    </>
  );
}
function Reading({ lesson }: { lesson: SchoolLesson }) {
  return (
    <>
      {lesson.reading_passages.map((r) => (
        <article className="school-card" key={r.id}>
          <b>{r.title}</b>
          {r.sentences.map((s, i) => (
            <Example
              key={i}
              text={s.ja}
              reading={s.hiragana + " · " + s.romaji}
              translation={s.translation}
            />
          ))}
        </article>
      ))}
      {lesson.dialogues.map((d) => (
        <article className="school-card" key={d.id}>
          <b>{d.title}</b>
          {d.lines.map((s, i) => (
            <Example
              key={i}
              who={s.speaker}
              text={s.line}
              reading={s.hiragana + " · " + s.romaji}
              translation={s.translation}
            />
          ))}
        </article>
      ))}
    </>
  );
}
function Writing({ lesson }: { lesson: SchoolLesson }) {
  const [index, setIndex] = useState(0),
    [value, setValue] = useState("");
  const w = lesson.writing_characters[index];
  return (
    <>
      <div className="school-chips">
        {lesson.writing_characters.map(({ character }, i) => (
          <button
            key={character}
            aria-pressed={i === index}
            onClick={() => {
              setIndex(i);
              setValue("");
              stopVoice();
            }}
          >
            {character}
          </button>
        ))}
      </div>
      <article className="school-card">
        <div className="school-line">
          <strong lang="ja">{w.character}</strong>
          <Play text={w.character} />
        </div>
        <p>
          {w.reading} · {w.meaning_vi}
        </p>
        <input
          className="school-input"
          aria-label="Luyện viết"
          placeholder="Viết lại từ mẫu…"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <WritingPad
          key={index}
          locale="ja-JP"
          target={w.character}
          answer={value}
          update={setValue}
        />
        {value && (
          <p role="status">
            {value.trim().normalize() === w.character
              ? "Đúng rồi!"
              : "So sánh với chữ mẫu rồi viết tiếp nhé."}
          </p>
        )}
      </article>
    </>
  );
}

type Actions = { draft?: Draft; save: (d: Draft) => void; reset: () => void };
export function SchoolUnit({
  id,
  draft,
  save,
  reset,
}: Actions & { id: string }) {
  const info = schoolInfo(id)!;
  const [lesson, setLesson] = useState<SchoolLesson>(),
    [failed, setFailed] = useState(false),
    [attempt, retry] = useState(0);
  const [tab, setTab] = useState(draft ? "Bài tập" : "Từ vựng");
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/school?lesson=" + info.lesson_id, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setLesson)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt, info]);
  if (failed)
    return (
      <p role="alert">
        Chưa tải được bài.{" "}
        <button
          className="link"
          onClick={() => {
            setFailed(false);
            retry(attempt + 1);
          }}
        >
          Thử lại
        </button>
      </p>
    );
  if (!lesson) return <p role="status">Đang tải bài {info.lesson_number}…</p>;
  const sections = [
    "Từ vựng",
    "Ngữ pháp",
    ...(lesson.reading_passages.length + lesson.dialogues.length
      ? ["Đọc & hội thoại"]
      : []),
    "Luyện chữ",
    "Bài tập",
  ];
  function top() {
    stopVoice();
    head.current?.closest("dialog")?.scrollTo(0, 0);
  }
  return (
    <div ref={head} className="school-unit">
      <div className="school-banner">
        <div>
          <strong lang="ja">{lesson.title_ja}</strong>
          <small>{lesson.title_vi}</small>
        </div>
        <Play text={lesson.title_ja.replace(/^第\d+課\s*/, "")} />
      </div>
      <details className="school-info">
        <summary>Mục tiêu và trang còn thiếu</summary>
        <ul>
          {lesson.objectives.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p>
          Chưa có trang {lesson.missing.join(", ")}. Bài nghe dùng giọng tổng
          hợp của HidroYa. Các từ và câu ngoài kho âm thanh dùng giọng trên
          thiết bị.
        </p>
      </details>
      <div className="school-tabs">
        {sections.map((t) => (
          <button
            key={t}
            aria-pressed={tab === t}
            onClick={() => {
              top();
              setTab(t);
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === "Từ vựng" && <Words lesson={lesson} />}
      {tab === "Ngữ pháp" &&
        lesson.grammar.map((g) => (
          <article className="school-card" key={g.id}>
            <strong lang="ja">{g.pattern}</strong>
            <p>{g.meaning}</p>
            <b>{g.structure}</b>
            <p>{g.explanation}</p>
            {g.examples.map((e, i) => (
              <Example
                key={i}
                text={e.ja}
                translation={e.vi}
                reading={e.hiragana + " · " + e.romaji}
              />
            ))}
            <details>
              <summary>Lỗi thường gặp</summary>
              {g.common_mistakes.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </details>
          </article>
        ))}
      {tab === "Đọc & hội thoại" && <Reading lesson={lesson} />}
      {tab === "Luyện chữ" && <Writing lesson={lesson} />}
      {tab === "Bài tập" && (
        <Quiz
          lesson={lesson}
          draft={draft}
          save={(state) => {
            const d = schoolDraft(id, state);
            if (d) save(d);
          }}
          reset={reset}
          top={top}
        />
      )}
    </div>
  );
}

function Quiz({
  lesson,
  draft,
  save,
  reset,
  top,
}: Actions & { lesson: SchoolLesson; top: () => void }) {
  const all = lesson.exercises;
  const { pos = 0, marks = {}, responses = {} } = draft || {};
  const q = all[pos],
    mark = marks[q.id],
    total = all.length;
  const { answer = "", picks = [], score } = responses[q.id] || {};
  const values = Object.values(marks);
  const next = Array.from(
    { length: total },
    (_, i) => (pos + 1 + i) % total,
  ).find((i) => !marks[all[i].id]);
  function go(i: number) {
    if (i === pos) return;
    top();
    save({ pos: i, marks, responses });
  }
  const patch = (changes: ResponseState) =>
    save({
      pos,
      marks,
      responses: { ...responses, [q.id]: { answer, picks, score, ...changes } },
    });
  function submit(result: Mark) {
    save({ pos, responses, marks: { ...marks, [q.id]: result } });
  }
  return (
    <div className="school-quiz">
      <div className="school-line">
        <select
          aria-label="Chọn câu luyện tập"
          value={pos}
          onChange={(e) => go(Number(e.target.value))}
        >
          {all.map((e, i) => (
            <option key={e.id} value={i}>
              Câu {i + 1} · {skillNames[e.skill]}{" "}
              {marks[e.id] === "wrong" ? "↻" : marks[e.id] ? "✓" : ""}
            </option>
          ))}
        </select>
        <small>
          Đã làm {values.length}/{total}
        </small>
      </div>
      <progress
        value={values.length}
        max={total}
        aria-label="Tiến độ bài tập"
      />
      {draft?.done && (
        <div className="school-summary" role="status">
          Đã hoàn thành bài {lesson.lesson_number} ·{" "}
          {values.filter((m) => m === "right").length} đúng ·{" "}
          {values.filter((m) => m === "wrong").length} cần ôn ·{" "}
          {values.filter((m) => m === "self").length} tự luyện
        </div>
      )}
      <article key={q.id} className="school-card">
        <span className="school-meta">
          {q.source === "textbook" ? "Theo sách" : "AI biên soạn"}
          {q.source_page ? " · Trang " + q.source_page : ""}
        </span>
        <div className="school-question">
          {q.type === "sentence_reordering"
            ? q.question.split("\n")[0]
            : q.question}
        </div>
        {q.skill === "reading" && q.type === "multiple_choice" && (
          <details>
            <summary>Xem bài đọc</summary>
            {lesson.reading_passages.map((r) => (
              <p key={r.id} lang="ja">
                {r.sentences.map((s) => s.ja).join(" ")}
              </p>
            ))}
          </details>
        )}
        {q.skill === "speaking" && <h3 lang="ja">{q.target_text}</h3>}
        {(mark ||
          ["listening", "speaking", "writing", "vocabulary"].includes(
            q.skill,
          ) ||
          q.type === "translation") && (
          <Play text={q.audio_text} label="Nghe mẫu" />
        )}
        {!mark ? (
          <Answer
            q={q}
            answer={answer}
            picks={picks}
            score={score}
            patch={patch}
            submit={submit}
          />
        ) : (
          <div className="school-result" data-mark={mark} role="status">
            <b>
              {mark === "right"
                ? "Đúng rồi!"
                : mark === "wrong"
                  ? "Chưa khớp đáp án mẫu"
                  : "Đã luyện nói"}
            </b>
            {score !== undefined && <p>Khớp câu mẫu {score}%</p>}
            {mark === "wrong" && (
              <p>
                Bạn trả lời ·{" "}
                {answer || picks.map((i) => q.options[i]).join("")}
              </p>
            )}
            <p>Mẫu · {q.correct_answer}</p>
            {q.explanation_vi}
          </div>
        )}
      </article>
      {mark && (
        <div className="school-actions">
          <button
            className="link"
            onClick={() => {
              const copy = { ...marks };
              delete copy[q.id];
              save({
                pos,
                marks: copy,
                responses: { ...responses, [q.id]: {} },
              });
              top();
            }}
          >
            <RotateCcw size={15} />
            Thử lại
          </button>
          {next !== undefined && (
            <button className="primary" onClick={() => go(next)}>
              Câu tiếp theo <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
      {draft && (
        <button className="link spaced" onClick={reset}>
          Học lại từ đầu
        </button>
      )}
    </div>
  );
}

function Answer({
  q,
  answer,
  picks,
  score,
  patch,
  submit,
}: {
  q: Exercise;
  answer: string;
  picks: number[];
  score?: number;
  patch: (change: ResponseState) => void;
  submit: (m: Mark) => void;
}) {
  if (q.skill === "speaking")
    return (
      <>
        <Recorder
          sentence={q.target_text}
          locale="ja-JP"
          report={(n) => patch({ score: n })}
        />
        {score !== undefined && <small>Đã ghi nhận mức khớp {score}%</small>}
        <button className="primary spaced" onClick={() => submit("self")}>
          Đã luyện nói
        </button>
      </>
    );
  const reorder = q.type === "sentence_reordering";
  const groups =
    q.type === "multiple_choice_cloze"
      ? Array.from(q.question.matchAll(/（([^）]+)）/g), (m) =>
          m[1].split(" / "),
        )
      : [];
  const slots =
    groups.length ||
    (q.type === "fill_in_the_blank" ? q.correct_answer.split(",").length : 0);
  const value = reorder ? picks.map((i) => q.options[i]).join("") : answer;
  const parts = answer.split(",");
  const ready =
    slots > 1
      ? parts.length === slots && parts.every(Boolean)
      : reorder
        ? picks.length === q.options.length
        : !!value.trim();
  return (
    <>
      {reorder ? (
        <>
          <div className="school-built" lang="ja">
            {value || "Chọn các từ theo thứ tự"}
          </div>
          <div className="school-chips">
            {q.options.map((t, i) => (
              <button
                key={i}
                disabled={picks.includes(i)}
                onClick={() => patch({ picks: [...picks, i] })}
              >
                {t}
              </button>
            ))}
            <button
              disabled={!picks.length}
              onClick={() => patch({ picks: picks.slice(0, -1) })}
            >
              <Undo2 size={16} />
              Hoàn tác
            </button>
          </div>
        </>
      ) : slots > 1 ? (
        <div className="school-chips">
          {Array.from({ length: slots }, (_, i) => (
            <label key={i}>
              {i + 1}{" "}
              <select
                value={parts[i] || ""}
                onChange={(e) => {
                  parts[i] = e.target.value;
                  patch({ answer: parts.join(",") });
                }}
              >
                <option value="">Chọn</option>
                {(groups[i] || q.options).map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
      ) : q.options.length ? (
        <div className="school-chips">
          {q.options.map((t) => (
            <button
              key={t}
              aria-pressed={t === answer}
              onClick={() => patch({ answer: t })}
            >
              {t}
            </button>
          ))}
        </div>
      ) : (
        <>
          <textarea
            aria-label="Đáp án"
            className="school-input"
            rows={3}
            maxLength={200}
            value={answer}
            onChange={(e) => patch({ answer: e.target.value })}
            placeholder={
              q.type === "translation"
                ? "Nhập bản dịch tiếng Việt…"
                : "Nhập câu trả lời bằng tiếng Nhật…"
            }
          />
          {q.type === "dictation" && (
            <WritingPad
              locale="ja-JP"
              target={q.target_text.replace(/。/g, "")}
              answer={answer}
              update={(v) => patch({ answer: v.slice(0, 200) })}
            />
          )}
        </>
      )}
      <button
        className="primary spaced"
        disabled={!ready}
        onClick={() => submit(matches(q, value) ? "right" : "wrong")}
      >
        <Check size={17} />
        Kiểm tra
      </button>
    </>
  );
}
