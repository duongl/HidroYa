import { useState } from "react";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Headphones,
  RotateCcw,
  Volume2,
  X,
} from "lucide-react";
import { japaneseBook } from "@/data";
import { listen, stopVoice } from "./player";

type Line = { line: string; translation: string };

function shuffle(lines: Line[]) {
  const order = lines.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

import type { Draft } from "@/study";
export function SchoolReview({
  lines,
  initial,
  checkpoint,
}: {
  lines: Line[];
  initial?: Draft;
  checkpoint: (state: Draft) => void;
}) {
  const [order, setOrder] = useState(() => initial?.order ?? shuffle(lines));
  const [answers, setAnswers] = useState<number[]>(initial?.answers ?? []);
  const [choice, setChoice] = useState<number | null>(initial?.choice ?? null);
  const step = answers.length;
  const done = step === order.length;
  const target = order[step];
  const answered = choice !== null;
  const score = answers.filter((answer, i) => answer === order[i]).length;
  function advance() {
    if (choice === null) return;
    stopVoice();
    setAnswers([...answers, choice]);
    checkpoint({
      pos: step + 1,
      answers: [...answers, choice],
      order,
      choice: null,
      done: step + 1 === order.length,
    });
    setChoice(null);
    if (step + 1 < order.length) listen(lines[order[step + 1]].line, "ja-JP");
  }
  return (
    <div className="school-review">
      <a
        className="link"
        href={japaneseBook.url}
        target="_blank"
        rel="noreferrer"
      >
        <span lang="ja">{japaneseBook.title}</span>
        <ExternalLink size={15} />
      </a>
      <h3>Gặp bạn ở trường</h3>
      {done ? (
        <div className="note" role="status">
          <b>
            Bạn trả lời đúng {score}/{order.length} câu.
          </b>
          <button
            className="secondary"
            onClick={() => {
              stopVoice();
              const next = shuffle(lines);
              setOrder(next);
              checkpoint({ pos: 0, answers: [], order: next, choice: null });
              setAnswers([]);
            }}
          >
            <RotateCcw size={16} />
            Làm lại
          </button>
        </div>
      ) : (
        <>
          <p>Nghe câu tiếng Nhật và chọn nghĩa tiếng Việt.</p>
          <div className="row">
            <button
              className="primary"
              onClick={() => listen(lines[target].line, "ja-JP")}
            >
              <Headphones size={18} />
              Nghe câu
            </button>
            <span aria-live="polite">
              Câu {step + 1}/{order.length}
            </span>
          </div>
          <div className="school-options">
            {lines.map(({ translation }, i) => (
              <button
                className="list"
                key={i}
                disabled={answered}
                data-result={
                  answered && i === target
                    ? "right"
                    : i === choice
                      ? "wrong"
                      : undefined
                }
                onClick={() => {
                  setChoice(i);
                  checkpoint({ pos: step, order, answers, choice: i });
                }}
              >
                {translation}
                {answered && i === target ? (
                  <Check aria-label="Đáp án đúng" />
                ) : (
                  i === choice && <X aria-label="Đáp án sai" />
                )}
              </button>
            ))}
          </div>
          {answered && (
            <>
              <p role="status">
                <b>{choice === target ? "Đúng rồi!" : "Chưa đúng."}</b>{" "}
                <span lang="ja">{lines[target].line}</span>{" "}
                {lines[target].translation}
              </p>
              <button className="primary" onClick={advance}>
                {step + 1 === order.length ? "Xem kết quả" : "Câu tiếp theo"}
                <ArrowRight size={16} />
              </button>
            </>
          )}
        </>
      )}
      <details className="dialogue" key={done ? "review" : "quiz"} open={done}>
        <summary>Hội thoại và bản dịch</summary>
        {lines.map(({ line, translation }, i) => (
          <div key={line}>
            <div className="row">
              <b>{i % 2 ? "B" : "A"}</b>
              <span lang="ja">{line}</span>
              <button
                className="round accent"
                aria-label={"Nghe lời thoại " + (i + 1)}
                onClick={() => listen(line, "ja-JP")}
              >
                <Volume2 size={18} />
              </button>
            </div>
            <small>{translation}</small>
          </div>
        ))}
        <p>
          Thêm か sau です để hỏi lịch sự. Thử thay 日本語 bằng 英語 để nói về
          sách tiếng Anh.
        </p>
      </details>
      <small>
        Bài bổ sung do HidroYa biên soạn. Điểm tính riêng, không cộng vào tiến
        độ JLPT.
      </small>
    </div>
  );
}
