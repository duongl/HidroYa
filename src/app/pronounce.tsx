import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  BookOpen,
  Box,
  ChevronLeft,
  ChevronRight,
  PenLine,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { languages, type Lang } from "@/data";
import { soundWords } from "@/sound-words";
import { alphabets, type Group, type Sound } from "@/phonetics";
import { hira } from "@/voices";
import { animateSound, guidance, type Playback } from "./articulation";
import { MouthDrawing } from "./mouth-drawing";
import { listen, stopVoice } from "./player";
import type { createMouth } from "./mouth";

const roman =
  "a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya - yu - yo ra ri ru re ro wa - - - o n".split(
    " ",
  );
const vowel: Record<string, string> = {
  a: "open",
  i: "i",
  u: "unround",
  e: "e",
  o: "round",
  n: "ng",
};
const kana: Group[] = ["Hiragana", "Katakana"].map((title, table) => ({
  title,
  description:
    "46 chữ cơ bản. Chọn một chữ để nghe cả âm tiết và xem khẩu hình của nguyên âm.",
  items: Array.from(hira).map((c, i) => {
    const label =
      table && c !== " " ? String.fromCharCode(c.charCodeAt(0) + 96) : c;
    const name = roman[i],
      focus = name.slice(-1);
    return {
      label,
      name,
      example: label,
      focus,
      pose: vowel[focus],
      audio: label,
      gap: c === " ",
      note:
        c === "ん"
          ? "Âm mũi cuối nhịp. Vị trí lưỡi có thể thay đổi theo âm theo sau."
          : c === "を"
            ? "Đọc là o khi dùng làm trợ từ."
            : "",
    };
  }),
}));

function Mouth({
  sound,
  playback,
}: {
  sound: Sound;
  playback: Playback | null;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<SVGSVGElement>(null);
  const model = useRef<ReturnType<typeof createMouth> | null>(null);
  const [front, setFront] = useState(false);
  const [drawing, setDrawing] = useState(() => {
    try {
      return localStorage.getItem("hy.mouthMode") === "2d";
    } catch {
      return false;
    }
  });
  const [load3D, setLoad3D] = useState(!drawing);
  function switchView(useDrawing: boolean) {
    setDrawing(useDrawing);
    if (!useDrawing) setLoad3D(true);
    try {
      localStorage.setItem("hy.mouthMode", useDrawing ? "2d" : "3d");
    } catch {
      /* Storage can be disabled. */
    }
  }
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  useEffect(() => {
    if (!load3D) return;
    let alive = true;
    const node = canvas.current!;
    const failed = () => {
      if (alive) {
        setStatus("failed");
        setDrawing(true);
      }
    };
    node.addEventListener("webglcontextlost", failed);
    import("./mouth")
      .then(({ createMouth }) => {
        if (!alive) return;
        model.current = createMouth(node, labels.current!);
        setStatus("ready");
      })
      .catch(failed);
    return () => {
      alive = false;
      node.removeEventListener("webglcontextlost", failed);
      model.current?.dispose();
      model.current = null;
    };
  }, [load3D]);
  useEffect(() => {
    if (!drawing && status === "ready") model.current?.view(front);
  }, [front, status, drawing]);
  useEffect(() => {
    if (drawing || status !== "ready") return;
    return animateSound(sound.pose, playback, ({ pose, bite }) =>
      model.current?.shape(pose, bite),
    );
  }, [status, sound, playback, drawing]);

  return (
    <>
      <div
        className="mouth-mode"
        role="group"
        aria-label="Kiểu minh họa khẩu hình"
      >
        <button
          disabled={status === "failed"}
          aria-pressed={!drawing}
          onClick={() => switchView(false)}
        >
          <Box size={17} />
          Mô hình 3D
        </button>
        <button aria-pressed={drawing} onClick={() => switchView(true)}>
          <PenLine size={17} />
          Nét vẽ 2D
        </button>
      </div>
      {status === "failed" && (
        <small role="status">Không mở được 3D. Đã chuyển sang nét vẽ 2D.</small>
      )}
      {drawing && <MouthDrawing sound={sound} playback={playback} />}
      {load3D && (
        <div className="mouth" hidden={drawing}>
          <div className="sound-tabs">
            {["Cắt nghiêng", "Chính diện"].map((label, i) => (
              <button
                key={label}
                aria-pressed={front === !!i}
                onClick={() => setFront(!!i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="anatomy">
            <canvas
              ref={canvas}
              role="img"
              aria-label={
                "Khẩu hình 3D của âm " +
                sound.focus +
                (front ? ", nhìn từ trước" : ", mặt cắt nghiêng, môi bên trái")
              }
            />
            <svg
              ref={labels}
              style={{
                visibility: status === "ready" && !front ? "visible" : "hidden",
              }}
              viewBox="0 0 540 316"
              aria-hidden="true"
            >
              <path />
              {[
                [174, 138],
                [131, 130],
                [327, 69],
                [289, 211],
              ].map(([x, y]) => (
                <circle key={x} cx={x} cy={y} r="4" />
              ))}
              <text x="26" y="50">
                Răng
              </text>
              <text x="26" y="248">
                Môi
              </text>
              <text x="513" y="27" textAnchor="end">
                Vòm miệng
              </text>
              <text x="463" y="258">
                Lưỡi
              </text>
            </svg>
            {status === "loading" && (
              <div role="status">Đang tải khẩu hình 3D…</div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function Pronounce({
  code,
  onLookup,
  accents,
}: {
  accents: React.ReactNode;
  code: Lang;
  onLookup: (word: string) => void;
}) {
  const lang = languages[code];
  const groups = code === "ja" ? kana : alphabets[code];
  const [tab, setTab] = useState(0),
    [index, setIndex] = useState(0);
  const [video, setVideo] = useState(false);
  const [playback, setPlayback] = useState<Playback | null>(null);
  const detail = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const group = groups[tab],
    sound = group.items[index];
  const letters = tab === 0 && (code === "vi" || code === "en");
  function play(item: Sound, slower = false) {
    listen(item.audio, lang.voice, slower ? 0.55 : 0.85);
    setPlayback({ start: performance.now(), slow: slower });
  }
  function select(i: number) {
    setIndex(i);
    play(group.items[i]);
  }
  function move(direction: number, vertical = false) {
    const table = grid.current;
    if (!table) return;
    const { items } = group;
    let next = index;
    if (vertical) {
      // Đếm cả các ô trống của bảng kana khi xác định cột trên màn hình.
      const columns =
        getComputedStyle(table).gridTemplateColumns.split(" ").length;
      const rows = Math.ceil(items.length / columns);
      if (rows === 1) return;
      const row = (Math.floor(index / columns) + direction + rows) % rows;
      const start = row * columns,
        target = start + (index % columns);
      for (let i = start; i < Math.min(start + columns, items.length); i++) {
        if (
          !items[i].gap &&
          (next === index || Math.abs(i - target) < Math.abs(next - target))
        )
          next = i;
      }
    } else {
      do {
        next = (next + direction + items.length) % items.length;
      } while (items[next].gap);
    }
    if (next === index) return;
    select(next);
    const active = table.children[next] as HTMLButtonElement;
    if (table.contains(document.activeElement))
      active.focus({ preventScroll: true });
    const offset =
      active.getBoundingClientRect().top - table.getBoundingClientRect().top;
    if (offset < 0) table.scrollTop += offset;
    else if (offset + active.offsetHeight > table.clientHeight)
      table.scrollTop += offset + active.offsetHeight - table.clientHeight;
  }
  const onArrow = useEffectEvent((e: KeyboardEvent) => {
    if (
      e.defaultPrevented ||
      e.isComposing ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      (e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest("input,textarea,select")))
    )
      return;
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
      return;
    e.preventDefault();
    move(
      e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1,
      e.key === "ArrowUp" || e.key === "ArrowDown",
    );
  });
  useEffect(() => {
    const dialog = detail.current?.closest("dialog");
    if (!dialog) return;
    dialog.addEventListener("keydown", onArrow);
    return () => dialog.removeEventListener("keydown", onArrow);
  }, []);
  return (
    <>
      <div className="sound-lab">
        <div className="sound-detail" ref={detail}>
          <div className="sound-title">
            <b lang={code}>
              {sound.label}
              {letters && sound.label.toLowerCase()}
            </b>
            <div aria-live="polite" aria-atomic="true">
              {letters ? (
                <>
                  <strong>Tên chữ {sound.name}</strong>
                  <span>
                    Âm <b>{sound.focus}</b> trong{" "}
                    <b lang={code}>{sound.example}</b>
                  </span>
                </>
              ) : (
                <>
                  <strong>
                    <span lang={code}>{sound.example}</span> · {sound.name}
                  </strong>
                  <span>
                    {tab === 2 ? "Thanh điệu" : "Âm minh họa"}{" "}
                    <b>{sound.focus}</b>
                  </span>
                </>
              )}
            </div>
            <div className="sound-nav">
              <button
                className="round"
                aria-label="Âm trước"
                aria-keyshortcuts="ArrowLeft"
                title="Âm trước (←)"
                onClick={() => move(-1)}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                className="round"
                aria-label="Âm tiếp theo"
                aria-keyshortcuts="ArrowRight"
                title="Âm tiếp theo (→)"
                onClick={() => move(1)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
          <Mouth sound={sound} playback={playback} />
          <div className="sound-controls">
            <button className="primary" onClick={() => play(sound)}>
              <Volume2 size={18} />
              Nghe mẫu
            </button>
            <button className="secondary" onClick={() => play(sound, true)}>
              <RotateCcw size={16} />
              Nghe chậm
            </button>
          </div>
        </div>
        <section className="sound-chart">
          <h3>
            {code === "ja"
              ? "Bảng kana"
              : code === "zh"
                ? "Bảng phiên âm Pinyin"
                : "Bảng chữ cái tiếng " + lang.name}
          </h3>
          {groups.length > 1 && (
            <div className="sound-tabs">
              {groups.map((g, i) => (
                <button
                  key={g.title}
                  aria-pressed={i === tab}
                  onClick={() => {
                    stopVoice();
                    setIndex(0);
                    setTab(i);
                    if (grid.current) grid.current.scrollTop = 0;
                    setPlayback(null);
                  }}
                >
                  {g.title}
                </button>
              ))}
            </div>
          )}
          {accents}
          <div
            key={tab}
            aria-label="Bảng âm, cuộn để xem thêm"
            ref={grid}
            className={"sound-grid " + (code === "ja" ? "five" : "")}
          >
            {group.items.map((item, i) =>
              item.gap ? (
                <span key={i} />
              ) : (
                <button
                  key={i}
                  aria-pressed={index === i}
                  onClick={() => select(i)}
                >
                  <b lang={code}>
                    {item.label}
                    {letters && item.label.toLowerCase()}
                  </b>
                  <small>{item.name}</small>
                </button>
              ),
            )}
          </div>
        </section>
      </div>
      <div className="sound-extra">
        <div className="sound-words">
          <span>
            <BookOpen size={16} />
            Tra từ
          </span>
          {soundWords(code, sound.example).map(({ word, reading }, slot) => (
            <span className="word-pair" key={slot}>
              <button
                onClick={() => onLookup(word)}
                aria-haspopup="dialog"
                title={"Tra từ " + word}
              >
                <b lang={code}>{word}</b>
                {reading && reading !== word && <span>{reading}</span>}
              </button>
              <button
                className="round"
                aria-label={"Nghe " + word}
                onClick={() => listen(word, lang.voice)}
              >
                <Volume2 size={16} />
              </button>
            </span>
          ))}
        </div>
        <p>
          {guidance(sound.pose)} {sound.note}
        </p>
        <p>{group.description}</p>
      </div>
      <div className="sound-video">
        {video ? (
          <iframe
            allowFullScreen
            src={"https://www.youtube-nocookie.com/embed/" + lang.video}
            title="Video luyện phát âm"
          />
        ) : (
          <button
            className="secondary"
            onClick={() => {
              stopVoice();
              setVideo(true);
            }}
          >
            <Play size={16} />
            Xem video phát âm
          </button>
        )}
        <a
          className="link"
          target="_blank"
          rel="noreferrer"
          href={"https://www.youtube.com/watch?v=" + lang.video}
        >
          Mở trên YouTube ↗
        </a>
      </div>
    </>
  );
}
