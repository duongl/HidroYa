import { useState, useEffect, useRef } from "react";
import { ArrowRight, CheckCircle, Mic, Square, Volume2 } from "lucide-react";
import { languages, type Lang, type Word } from "@/data";
type Course = (typeof languages)[Lang];

import { WritingPad } from "./writing-pad";
import { listen, stopVoice } from "./player";
function ListenBar({ word, locale }: { word: Word; locale: string }) {
  const [text, setText] = useState("");
  return (
    <>
      <div className="listen-bar">
        {[
          [word.word, "Nghe từ"],
          [word.example, "Nghe câu"],
        ].map(([value, label]) => (
          <button
            type="button"
            key={label}
            onClick={() => listen(value, locale)}
          >
            <Volume2 size={16} />
            {label}
          </button>
        ))}
        <button type="button" onClick={() => listen(word.word, locale, 0.55)}>
          Nghe chậm
        </button>
      </div>
      <details className="phrase">
        <summary>Nghe cụm từ khác</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            listen(text, locale);
          }}
        >
          <input
            aria-label="Cụm từ cần nghe"
            placeholder="Nhập hoặc dán cụm từ…"
            maxLength={240}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            disabled={!text.trim()}
            className="round accent"
            aria-label="Đọc cụm từ"
          >
            <Volume2 size={18} />
          </button>
        </form>
        <small>
          Văn bản ngoài bài dùng giọng của thiết bị. Tránh nhập thông tin riêng
          tư.
        </small>
      </details>
    </>
  );
}
import { scoreSpeech } from "@/score";
import type { Draft } from "@/study";
export function Recorder({
  sentence,
  locale,
  report,
}: {
  sentence: string;
  locale: string;
  report: (n: number | undefined) => void;
}) {
  const worker = useRef<Worker | null>(null);
  const [status, setStatus] = useState(""),
    [heard, setHeard] = useState(""),
    [asking, setAsking] = useState(false);
  const result = heard ? scoreSpeech(sentence, heard, locale) : null;
  function fail() {
    worker.current?.terminate();
    worker.current = null;
    setStatus("");
    setProblem(
      "Chưa nhận diện được. Kiểm tra kết nối tải mô hình hoặc thử nói lại.",
    );
  }
  async function grade() {
    setStatus("Đang tải Whisper…");
    setProblem("");
    setHeard("");
    try {
      const audio = await (await fetch(src)).arrayBuffer();
      const ctx = new OfflineAudioContext(1, 16000, 16000);
      const samples = (await ctx.decodeAudioData(audio)).getChannelData(0);
      if (!alive.current) return;
      if (!samples.some((v) => Math.abs(v) > 0.012)) {
        fail();
        setProblem("Âm lượng quá nhỏ. Hãy nói gần mic hơn.");
        return;
      }
      const language = (
        {
          ja: "japanese",
          zh: "chinese",
          en: "english",
          vi: "vietnamese",
        } as Record<string, string>
      )[locale.slice(0, 2)];
      const model = (worker.current ??= new Worker("/whisper-worker.js", {
        type: "module",
      }));
      model.onmessage = ({ data }) => {
        if (data.error || data.text === "") {
          fail();
          return;
        }
        if (data.text) {
          setHeard(data.text);
          setStatus("");
          report(scoreSpeech(sentence, data.text, locale).score);
        } else
          setStatus(
            data.ready
              ? "Đang nhận diện…"
              : "Tải mô hình · " + data.progress + "%",
          );
      };
      model.onerror = fail;
      model.postMessage({ samples, language }, [samples.buffer]);
    } catch {
      if (alive.current) fail();
    }
  }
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
      worker.current?.terminate();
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
    stopVoice();
    setAsking(true);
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
      setSrc("");
      setHeard("");
      report(undefined);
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
    } finally {
      if (alive.current) setAsking(false);
    }
  }
  return (
    <div className="recorder">
      <button
        className="secondary spaced"
        disabled={asking || !!status}
        onClick={start}
      >
        {recording ? <Square size={17} /> : <Mic size={17} />}
        {recording ? "Dừng ghi" : src ? "Ghi lại" : "Ghi âm thử"}
      </button>
      {src && !recording && <audio controls src={src} />}
      {src && !recording && !heard && (
        <button className="primary" disabled={!!status} onClick={grade}>
          {status || "Chấm giọng"}
        </button>
      )}
      {result && (
        <div className="speech-grade" role="status">
          <strong>{result.score}% khớp câu mẫu</strong>
          <div>
            {result.words.map(({ word, ok }, i) => (
              <button
                key={i}
                onClick={() => listen(word, locale)}
                data-ok={ok}
                aria-label={(ok ? "Khớp " : "Cần luyện ") + word}
              >
                {ok ? "✓" : "×"} {word}
              </button>
            ))}
          </div>
          <p>Máy nghe được “{heard}”</p>
          {result.extra.length > 0 && <p>Từ thừa · {result.extra.join(" ")}</p>}
          <small>
            Chạm từng từ để nghe. Điểm so khớp lời nói, chưa đánh giá chính xác
            từng âm hay thanh điệu.
          </small>
        </div>
      )}
      <small role="status">
        {problem ||
          "Ghi tối đa 30 giây trên thiết bị. Lần chấm đầu cần tải mô hình Whisper."}
      </small>
    </div>
  );
}
export function Practice({
  skill,
  lang,
  unit,
  initial,
  checkpoint,
  next,
  pronounce,
}: {
  skill: number;
  lang: Course;
  unit: Word[];
  initial?: Draft;
  checkpoint: (state: Draft) => void;
  next: () => void;
  pronounce: () => void;
}) {
  const [state, setState] = useState<Draft>(
    initial ?? { pos: 0, answer: "", correct: false },
  );
  const { pos, answer = "", correct = false, wrong, score } = state;
  function save(patch: Partial<Draft>) {
    const value = { ...state, ...patch };
    value.done = value.pos === unit.length - 1 && value.correct;
    setState(value);
    checkpoint(value);
  }
  const feedback = wrong ? "Chưa đúng. Thử lại nhé!" : "";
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
      save({ correct: true, wrong: false });
    } else save({ wrong: true });
  }
  function advance() {
    stopVoice();
    if (pos === unit.length - 1) {
      next();
      return;
    }
    save({
      pos: pos + 1,
      answer: "",
      wrong: false,
      correct: false,
      score: undefined,
    });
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
            "Gõ hoặc viết tay từ tương ứng với nghĩa bên dưới.",
          ][skill]
        }
      </p>
      <ListenBar key={pos} word={w} locale={lang.voice} />
      {skill === 1 && (
        <>
          <h3>{w.example}</h3>
          <p>{w.translation}</p>
          <div className="row">
            <button className="link" onClick={pronounce}>
              Khẩu hình
            </button>
          </div>
          {!correct && (
            <>
              <Recorder
                key={pos}
                sentence={w.example}
                locale={lang.voice}
                report={(n) => save({ score: n })}
              />
              {score !== undefined && (
                <small>Điểm đã ghi nhận · {score}%</small>
              )}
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
            <div className="answer-option" key={i}>
              <button className="list" onClick={() => check(unit[i].word)}>
                <b>{"ABC"[j]}</b>
                {skill === 0 ? unit[i].word : unit[i].meaning}
              </button>
              <button
                type="button"
                className="round accent"
                aria-label={"Nghe phương án " + "ABC"[j]}
                onClick={() => listen(unit[i].word, lang.voice)}
              >
                <Volume2 size={17} />
              </button>
            </div>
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
            maxLength={150}
            aria-label="Đáp án"
            placeholder="Nhập đáp án…"
            value={answer}
            onChange={(e) => save({ answer: e.target.value, wrong: false })}
          />
          <WritingPad
            key={pos}
            locale={lang.voice}
            target={w.word}
            answer={answer}
            update={(value) => {
              save({ answer: value.slice(0, 150), wrong: false });
            }}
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
              <button
                className="round"
                aria-label="Nghe lại đáp án"
                onClick={() => listen(w.word, lang.voice)}
              >
                <Volume2 size={16} />
              </button>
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
