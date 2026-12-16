import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  Eraser,
  PenLine,
  Undo2,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Delete,
} from "lucide-react";
import { latin, recognizer, type Ink, type Templates, type Point } from "@/ink";

const variants = [
  "aáàảãạăắằẳẵặâấầẩẫậ",
  "eéèẻẽẹêếềểễệ",
  "iíìỉĩị",
  "oóòỏõọôốồổỗộơớờởỡợ",
  "uúùủũụưứừửữự",
  "yýỳỷỹỵ",
  "dđ",
];
const path = (line: Point[]) =>
  "M" + line.join(" L") + (line.length === 1 ? " l0.1 0" : "");
function Guide({ lines }: { lines: Ink }) {
  const [step, setStep] = useState(0),
    [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => {
      if (step === lines.length - 1) setPlaying(false);
      else setStep(step + 1);
    }, 850);
    return () => clearTimeout(t);
  }, [playing, step, lines.length]);
  function jump(n: number) {
    setPlaying(false);
    setStep(n);
  }
  return (
    <div className="guide">
      <svg viewBox="0 0 100 100" aria-label="Thứ tự nét mẫu" role="img">
        {lines.map((l, i) => (
          <path key={i} d={path(l)} stroke={i < step ? "#29344f" : "#e4e4eb"} />
        ))}
        <path
          key={step}
          className="trace"
          d={path(lines[step])}
          pathLength={1}
          stroke="var(--strong)"
        />
        <circle
          cx={lines[step][0][0]}
          cy={lines[step][0][1]}
          r={2.5}
          fill="var(--pink)"
        />
      </svg>
      <b>
        Nét {step + 1} / {lines.length}
      </b>
      <div className="ink-row">
        <button
          type="button"
          disabled={!step}
          aria-label="Nét trước"
          onClick={() => jump(step - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          aria-label={playing ? "Tạm dừng" : "Chạy mẫu"}
          onClick={() => {
            if (!playing && step === lines.length - 1) setStep(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}
        </button>
        <button
          type="button"
          disabled={step === lines.length - 1}
          aria-label="Nét sau"
          onClick={() => jump(step + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
export function WritingPad({
  target,
  locale,
  answer,
  update,
}: {
  target: string;
  locale: string;
  answer: string;
  update: (s: string) => void;
}) {
  const [open, setOpen] = useState(false),
    [guide, setGuide] = useState(false),
    [index, setIndex] = useState(0);
  const [bank, setBank] = useState<Templates>({}),
    [failed, setFailed] = useState(false);
  const [ink, setInk] = useState<Ink>([]),
    [current, setCurrent] = useState<Point[]>([]);
  const pen = useRef<number | null>(null);
  const lang = locale.slice(0, 2),
    asian = lang === "ja" || lang === "zh";
  useEffect(() => {
    if (!open || !asian) return;
    const c = new AbortController();
    setFailed(false);
    fetch("/strokes/" + lang + ".json", { signal: c.signal })
      .then((r) => r.json())
      .then((data) => setBank(data.letters))
      .catch(() => {
        if (!c.signal.aborted) setFailed(true);
      });
    return () => c.abort();
  }, [open, lang, asian]);
  const match = useMemo(() => recognizer(asian ? bank : latin), [asian, bank]);
  const suggestions = useMemo(() => match(ink), [ink, match]);
  const marks =
    lang === "vi" && answer
      ? variants.find((s) => s.includes(answer.slice(-1)))
      : null;
  function point(e: PointerEvent<SVGSVGElement>): Point {
    const r = e.currentTarget.getBoundingClientRect();
    const clamp = (n: number) => Math.max(0, Math.min(100, n));
    return [
      clamp(((e.clientX - r.left) * 100) / r.width),
      clamp(((e.clientY - r.top) * 100) / r.height),
    ];
  }
  function clear() {
    pen.current = null;
    setCurrent([]);
    setInk([]);
  }
  function insert(c: string) {
    update(answer + c);
    clear();
    setIndex(Math.min(target.length - 1, answer.length + 1));
  }
  return (
    <div className="handwriting">
      <div className="ink-row">
        <button
          type="button"
          aria-expanded={open}
          aria-pressed={open}
          onClick={() => setOpen(!open)}
        >
          <PenLine size={16} /> Viết tay
        </button>
        {asian && (
          <button
            type="button"
            aria-pressed={open && guide}
            onClick={() => {
              setGuide(!open || !guide);
              setOpen(true);
            }}
          >
            Thứ tự nét
          </button>
        )}
      </div>
      {open && (
        <>
          <small>
            Viết từng chữ vào ô rồi chọn gợi ý gần nhất.
            {lang === "vi" && " Chọn dấu sau khi thêm chữ."}
          </small>
          {guide && (
            <div className="ink-row">
              {[...target].map((ch, i) => (
                <button
                  type="button"
                  lang={lang}
                  key={i}
                  aria-pressed={index === i}
                  onClick={() => setIndex(i)}
                >
                  {ch}
                </button>
              ))}
            </div>
          )}
          <div className="ink-area">
            {guide && bank[target[index]] && (
              <Guide lines={bank[target[index]]} key={index} />
            )}
            <div className="pad">
              <svg
                viewBox="0 0 100 100"
                role="img"
                aria-label="Ô viết tay"
                onPointerDown={(e) => {
                  if (
                    pen.current !== null ||
                    e.button !== 0 ||
                    ink.length >= 40
                  )
                    return;
                  pen.current = e.pointerId;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setCurrent([point(e)]);
                }}
                onPointerMove={(e) => {
                  if (pen.current !== e.pointerId) return;
                  const pt = point(e);
                  setCurrent((old) => (old.length < 500 ? [...old, pt] : old));
                }}
                onPointerUp={(e) => {
                  if (pen.current !== e.pointerId) return;
                  pen.current = null;
                  setInk([...ink, [...current, point(e)]]);
                  setCurrent([]);
                }}
                onLostPointerCapture={(e) => {
                  if (pen.current === e.pointerId) {
                    pen.current = null;
                    setCurrent([]);
                  }
                }}
              >
                <path
                  stroke="var(--line)"
                  strokeWidth={0.7}
                  strokeDasharray="2 2"
                  d="M50 0V100 M0 50H100 M0 0L100 100 M0 100L100 0"
                />
                {[...ink, current].map((l, i) =>
                  l.length ? (
                    <path d={path(l)} key={i} stroke="var(--strong)" />
                  ) : null,
                )}
              </svg>
              <b>{ink.length} nét</b>
              <div className="ink-row">
                <button
                  type="button"
                  disabled={!ink.length}
                  onClick={() => setInk(ink.slice(0, -1))}
                  aria-label="Hoàn tác nét"
                >
                  <Undo2 size={16} />
                </button>
                <button type="button" aria-label="Xóa nét" onClick={clear}>
                  <Eraser size={16} />
                </button>
              </div>
            </div>
          </div>
          {asian && !Object.keys(bank).length && (
            <small role="status">
              {failed
                ? "Không tải được mẫu nét. Hãy đóng và mở lại Viết tay."
                : "Đang tải mẫu nét…"}
            </small>
          )}
          <div className="ink-row candidates" aria-live="polite">
            {suggestions.map((c) => (
              <button
                type="button"
                lang={lang}
                key={c}
                onClick={() => insert(c)}
              >
                {c}
              </button>
            ))}
          </div>
          {marks && (
            <div className="ink-row">
              {[...marks].map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => update(answer.slice(0, -1) + c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
          <div className="ink-row">
            <strong>{answer || "Đáp án"}</strong>
            {!asian && (
              <button type="button" onClick={() => insert(" ")}>
                Cách
              </button>
            )}
            <button
              type="button"
              aria-label="Xóa chữ cuối"
              disabled={!answer}
              onClick={() => {
                update(answer.slice(0, -1));
                setIndex(
                  Math.max(0, Math.min(target.length - 1, answer.length - 1)),
                );
              }}
            >
              <Delete size={17} />
            </button>
          </div>
          {asian && (
            <a
              className="link"
              href="/strokes/nguon.txt"
              target="_blank"
              rel="noreferrer"
            >
              Mẫu nét · {lang === "ja" ? "KanjiVG" : "Hanzi Writer"}
            </a>
          )}
        </>
      )}
    </div>
  );
}
