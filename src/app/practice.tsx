import { useState, useEffect, useRef } from "react";
import { ArrowRight, CheckCircle, Mic, Square, Volume2 } from "lucide-react";
import { languages, type Lang, type Word } from "@/data";
type Course = (typeof languages)[Lang];

import { listen, stopVoice } from "./player";
function Recorder() {
  const recorder = useRef<MediaRecorder | null>(null),
    [recording, setRecording] = useState(false),
    [src, setSrc] = useState(""),
    [problem, setProblem] = useState("");
  const alive = useRef(true),
    timer = useRef<number>(0);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      clearTimeout(timer.current);
      recorder.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src],
  );
  async function start() {
    if (recording) {
      if (recorder.current?.state === "recording") recorder.current.stop();
      return;
    }
    setProblem("");
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!alive.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const rec = new MediaRecorder(stream);
      recorder.current = rec;
      rec.ondataavailable = (e) => {
        if (alive.current) setSrc(URL.createObjectURL(e.data));
      };
      rec.onstop = () => {
        clearTimeout(timer.current);
        rec.stream.getTracks().forEach((t) => t.stop());
        if (alive.current) setRecording(false);
      };
      rec.start();
      setRecording(true);
      timer.current = window.setTimeout(() => {
        if (rec.state === "recording") rec.stop();
      }, 30000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      setProblem(
        "Không mở được mic. Bạn vẫn có thể đọc to và tự so sánh với mẫu.",
      );
    }
  }
  return (
    <>
      <button className="secondary spaced" onClick={start}>
        {recording ? <Square size={17} /> : <Mic size={17} />}
        {recording ? "Dừng ghi" : "Ghi âm thử"}
      </button>
      {src && !recording && <audio controls src={src} />}
      <small>
        {problem ||
          "Ghi tối đa 30 giây. Bản ghi chỉ phát trên thiết bị của bạn."}
      </small>
    </>
  );
}
export function Practice({
  skill,
  lang,
  unit,
  onComplete,
  next,
  pronounce,
}: {
  skill: number;
  lang: Course;
  unit: Word[];
  onComplete: () => void;
  next: () => void;
  pronounce: () => void;
}) {
  const [pos, setPos] = useState(0),
    [answer, setAnswer] = useState(""),
    [feedback, setFeedback] = useState(""),
    [correct, setCorrect] = useState(false);
  const w = unit[pos];
  const [order] = useState(() =>
    unit
      .map(() => [0, 1, 2])
      .map((a) => {
        for (let i = 2; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      }),
  );
  function check(value: string) {
    if (value.trim().normalize().toLowerCase() === w.word.toLowerCase()) {
      setCorrect(true);
      setFeedback("");
      if (pos === unit.length - 1) onComplete();
    } else setFeedback("Chưa đúng. Thử lại nhé!");
  }
  function advance() {
    stopVoice();
    if (pos === unit.length - 1) {
      next();
      return;
    }
    setPos(pos + 1);
    setCorrect(false);
    setFeedback("");
    setAnswer("");
  }
  return (
    <div className="exercise">
      <div className="row">
        <progress max={unit.length} value={pos + Number(correct)} />
        <b>
          {pos + 1} / {unit.length}
        </b>
      </div>
      <p>
        {
          [
            "Nghe và chọn từ bạn vừa nghe.",
            "Nghe mẫu, đọc lại cả câu rồi so sánh.",
            "Chọn nghĩa của từ được in đậm trong câu.",
            "Gõ từ tương ứng với nghĩa bên dưới.",
          ][skill]
        }
      </p>
      {skill === 0 && (
        <div className="row">
          <button
            className="primary"
            onClick={() => listen(w.word, lang.voice)}
          >
            <Volume2 /> Nghe từ
          </button>
          <button
            className="link"
            onClick={() => listen(w.word, lang.voice, 0.55)}
          >
            Nghe chậm
          </button>
        </div>
      )}
      {skill === 1 && (
        <>
          <h3>{w.example}</h3>
          <p>{w.translation}</p>
          <div className="row">
            <button
              className="link"
              onClick={() => listen(w.example, lang.voice)}
            >
              <Volume2 size={18} />
              Nghe mẫu
            </button>
            <button className="link" onClick={pronounce}>
              Khẩu hình
            </button>
          </div>
          {!correct && (
            <>
              <Recorder key={pos} />
              <button className="primary spaced" onClick={() => check(w.word)}>
                Đã tự luyện câu này
              </button>
            </>
          )}
        </>
      )}
      {skill === 2 && (
        <h3 className="sentence">
          {w.example
            .split(new RegExp("(" + w.word + ")", "i"))
            .map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part))}
          {!w.example.toLowerCase().includes(w.word.toLowerCase()) && (
            <em> · {w.word}</em>
          )}
        </h3>
      )}
      {(skill === 0 || skill === 2) && !correct && (
        <div className="answers">
          {order[pos].map((i, j) => (
            <button
              key={i}
              className="list"
              onClick={() => check(unit[i].word)}
            >
              <b>{"ABC"[j]}</b>
              {skill === 0 ? unit[i].word : unit[i].meaning}
            </button>
          ))}
        </div>
      )}
      {skill === 3 && !correct && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            check(answer);
          }}
        >
          <h3>{w.meaning}</h3>
          <input
            autoComplete="off"
            required
            aria-label="Đáp án"
            placeholder="Nhập đáp án…"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <details>
            <summary>Gợi ý</summary>
            {w.sound} · {w.word[0]}…
          </details>
          <button className="primary spaced">Kiểm tra</button>
        </form>
      )}
      <p role="status">{feedback}</p>
      {correct && (
        <>
          <div className="note">
            <CheckCircle />
            <div>
              <b>
                {w.word} · {w.sound}
              </b>
              <p>{w.meaning}</p>
              {w.hint}
            </div>
          </div>
          <button className="primary spaced" onClick={advance}>
            {pos < 2
              ? "Câu tiếp theo"
              : skill === 3
                ? "Trở về ôn luyện"
                : "Kỹ năng tiếp theo"}
            <ArrowRight size={18} />
          </button>
        </>
      )}
    </div>
  );
}
