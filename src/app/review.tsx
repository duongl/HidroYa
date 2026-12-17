import type { Draft } from "@/study";
import { Volume2, ArrowRight, BookOpen } from "lucide-react";
import { listen } from "./player";
export type ReviewWord = {
  course_id: string;
  theme: string;
  word: string;
  reading: string;
  meaning: string;
};
function shuffle() {
  const order = [0, 1, 2, 3, 4, 5];
  for (let i = 5; i > 0; --i) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
export function Review({
  words,
  locale,
  draft,
  save,
  lookup,
}: {
  words: ReviewWord[];
  locale: string;
  draft?: Draft;
  save: (d: Draft) => void;
  lookup: (word: string) => void;
}) {
  if (words.length !== 6) return <p>Đang tải từ điển…</p>;
  const start = () =>
    save({ order: shuffle(), pos: 0, choice: null, answers: [], done: false });
  const { pos, order, choice, answers } = draft || { pos: 0 };
  const i = order?.[pos];
  const current = words[i ?? 0];
  const tally = answers?.filter((n, j) => n === order?.[j]).length;
  return (
    <section className="review">
      <h3>{words[0].theme} · 6 từ</h3>
      {order && answers && pos < 6 && i !== undefined ? (
        <>
          <div className="row">
            <progress value={pos} max={6} />
            <b>{pos + 1} / 6</b>
          </div>
          <p>Chọn nghĩa phù hợp với từ sau.</p>
          <div className="row">
            <h3>{current.word}</h3>
            <button
              className="round accent"
              onClick={() => listen(current.word, locale)}
              aria-label="Nghe từ"
            >
              <Volume2 size={18} />
            </button>
            {current.reading}
          </div>
          <div className="school-options">
            {words.map((w, j) => (
              <button
                className="list"
                key={w.word}
                disabled={choice != null}
                data-result={
                  choice == null
                    ? undefined
                    : i === j
                      ? "right"
                      : choice === j
                        ? "wrong"
                        : undefined
                }
                onClick={() => save({ order, pos, choice: j, answers })}
              >
                {w.meaning}
              </button>
            ))}
          </div>
          {choice != null && (
            <>
              <p role="status">
                {choice === i ? "Đúng rồi!" : "Chưa đúng."} {current.word} ·{" "}
                {current.meaning}
              </p>
              <button
                className="primary"
                onClick={() =>
                  save({
                    order,
                    pos: pos + 1,
                    choice: null,
                    answers: [...answers, choice],
                    done: pos === 5,
                  })
                }
              >
                {pos === 5 ? "Xem kết quả" : "Câu tiếp theo"}
                <ArrowRight size={16} />
              </button>
            </>
          )}
        </>
      ) : (
        <>
          <p>
            {draft?.done
              ? "Bạn đã trả lời đúng " + tally + "/6 câu."
              : "Nghe từng từ, xem nghĩa rồi thử kiểm tra trí nhớ."}
          </p>
          {words.map((w) => (
            <div key={w.word} className="row review-word">
              <button
                className="round accent"
                aria-label={"Nghe " + w.word}
                onClick={() => listen(w.word, locale)}
              >
                <Volume2 size={16} />
              </button>
              <button className="link" onClick={() => lookup(w.word)}>
                <b>{w.word}</b> <BookOpen size={14} />
              </button>
              <span>{w.meaning}</span>
            </div>
          ))}
          <button className="primary spaced" onClick={start}>
            {draft?.done ? "Ôn lại" : "Kiểm tra 6 từ"}
            <ArrowRight size={17} />
          </button>
        </>
      )}
    </section>
  );
}
