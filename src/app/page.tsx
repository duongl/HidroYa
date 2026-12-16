"use client";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  BookOpen,
  BookOpenText,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  ExternalLink,
  GraduationCap,
  Headphones,
  Languages,
  LibraryBig,
  Lightbulb,
  Map,
  Menu,
  Mic,
  Pause,
  Play,
  Search,
  Sparkles,
  UserRound,
  Volume2,
  X,
} from "lucide-react";
import {
  codes,
  japaneseBook,
  languages,
  lexicon,
  skills,
  type Lang,
  type Word,
} from "@/data";
import { Profile, type Account } from "./profile";
import { Practice } from "./practice";
import { Pronounce } from "./pronounce";
import { findSoundWord } from "@/sound-words";

import { listen, stopVoice, preview, applyCatalog, setRegion } from "./player";
import { chat, voices, ids, type Speaker } from "@/voices";

type Panel =
  | "Giọng đọc"
  | "Giới thiệu"
  | "Ôn luyện"
  | "Tiếng Nhật học đường"
  | "Tài liệu ôn thi"
  | "Từ điển"
  | "Thông tin cá nhân"
  | "Lộ trình học"
  | "Luyện phát âm"
  | "Sổ tay"
  | "Bài tập"
  | "Từ vựng"
  | "Đăng nhập";
const nav: Panel[] = ["Giới thiệu", "Ôn luyện", "Tài liệu ôn thi", "Từ điển"];
import { SchoolReview } from "./japanese";
import { FallingLeaves, Journey } from "./seasons";
function Flag({ code }: { code: Lang }) {
  return (
    <span aria-hidden className={"flag " + code}>
      {code === "vi" ? "★" : code === "zh" ? "★" : ""}
    </span>
  );
}
function Modal({
  title,
  close,
  motionControl,
  children,
}: {
  title: string;
  close: () => void;
  motionControl?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const el = ref.current!;
    const overflow = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = overflow;
      stopVoice();
    };
  }, []);
  return (
    <dialog
      className={title === "Luyện phát âm" ? "pronunciation" : undefined}
      ref={ref}
      aria-labelledby={titleId}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="modalTitle">
          <h2 id={titleId}>{title}</h2>
          {motionControl}
          <button className="round" aria-label="Đóng" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
function normalize(s: string) {
  return s
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("đ", "d")
    .trim();
}
const read = (key: string) => {
  try {
    return JSON.parse(localStorage.getItem("hy." + key) || "null");
  } catch {
    return null;
  }
};
const savedLevel = (c: Lang) => {
  const i = read(c + ".level");
  return Number.isInteger(i) && languages[c].levels[i] ? i : 0;
};
const save = (key: string, data: unknown) => {
  try {
    localStorage.setItem("hy." + key, JSON.stringify(data));
  } catch {}
};
export default function Home() {
  const [code, setCode] = useState<Lang>("ja"),
    [level, setLevel] = useState(0),
    [panel, setPanel] = useState<Panel | null>(null);
  const [menu, setMenu] = useState(""),
    [query, setQuery] = useState(""),
    [lookup, setLookup] = useState<string | null>(null),
    [word, setWord] = useState(0),
    [skill, setSkill] = useState(0);
  const [progress, setProgress] = useState<string[]>([]),
    [bookmarks, setBookmarks] = useState<string[]>([]),
    [account, setAccount] = useState<Account | null>(null);
  const [paused, setPaused] = useState(true),
    [error, setError] = useState("");
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPaused(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  const motionControl = (
    <button
      aria-label={paused ? "Bật hiệu ứng" : "Tạm dừng hiệu ứng"}
      className="pause"
      onClick={() => setPaused((value) => !value)}
    >
      {paused ? <Play size={15} /> : <Pause size={15} />}
    </button>
  );
  const showJourney = panel === "Lộ trình học" || panel === "Luyện phát âm";
  const [voice, setVoice] = useState<Speaker>("vi-north");
  const [catalog, setCatalog] = useState<Partial<Record<Lang, Word[]>>>({});
  const [supplement, setSupplement] = useState(() =>
    chat.map(([line, translation]) => ({ line, translation })),
  );
  const [syncMessage, setSyncMessage] = useState("");
  const pending = useRef(Promise.resolve());
  const header = useRef<HTMLElement>(null);
  const lang = languages[code],
    all = catalog[code] ?? lexicon(code),
    unit = all.slice(level * 3, level * 3 + 3),
    current = unit[word],
    label = [lang.exam, lang.levels[level]].filter(Boolean).join(" ");
  const key = code + "-" + level + "-",
    done = skills.filter((_, i) => progress.includes(key + i)).length;
  useEffect(() => {
    const stored = read("language");
    if (codes.includes(stored)) {
      setCode(stored);
      setLevel(savedLevel(stored));
    }
    setProgress(read("progress") || []);
    setBookmarks(read("bookmarks") || []);
    const useVoice = (id: Speaker) => {
      if (ids.includes(id) && id.startsWith("vi-")) {
        setVoice(id);
        setRegion(id);
      }
    };
    useVoice(read("voice") || "vi-north");
    const controller = new AbortController();
    const { signal } = controller;
    fetch("/api/catalog", { signal })
      .then((r) => r.json())
      .then((data) => {
        if (
          signal.aborted ||
          !data.catalog ||
          !codes.every((c) => data.catalog[c]?.length === lexicon(c).length)
        )
          return;
        applyCatalog(data.audio);
        if (data.supplement?.length === chat.length)
          setSupplement(data.supplement);
        setCatalog(data.catalog);
      })
      .catch(() => {});
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const params = new URLSearchParams(location.search);
    if (params.has("login")) {
      setPanel("Thông tin cá nhân");
      if (params.get("login") === "error")
        setError("Đăng nhập chưa thành công. Hãy thử lại.");
      history.replaceState(null, "", "/");
    }
    fetch("/api/profile", { signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(async (data) => {
        if (signal.aborted) return;
        setAccount(data);
        if (!data.user) return;
        setProgress([]);
        setBookmarks([]);
        useVoice("vi-north");
        try {
          const res = await fetch("/api/study", { signal });
          if (!res.ok) throw Error();
          const remote = await res.json();
          if (signal.aborted) return;
          setBookmarks(remote.bookmarks);
          setProgress(remote.progress);
          useVoice(remote.voice || "vi-north");
        } catch {
          if (!signal.aborted)
            setSyncMessage("Chưa tải được dữ liệu học từ tài khoản.");
        }
      })
      .catch(() => {
        if (!signal.aborted) setError("Chưa kết nối được máy chủ.");
      });
    function outside(e: PointerEvent) {
      if (!header.current?.contains(e.target as Node)) setMenu("");
    }
    function esc(e: KeyboardEvent) {
      if (e.key === "Escape") setMenu("");
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      controller.abort();
      stopVoice();
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, []);
  function sync(change: Record<string, unknown>) {
    pending.current = pending.current
      .then(async () => {
        const res = await fetch("/api/study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(change),
        });
        if (!res.ok) throw Error();
      })
      .catch(() =>
        setSyncMessage(
          "Thay đổi vừa rồi chưa được lưu trên tài khoản. Hãy tải lại và thử lại.",
        ),
      );
  }
  const speaker = code === "vi" ? voice : code;
  function chooseRegion(id: Speaker) {
    stopVoice();
    setVoice(id);
    setRegion(id);
    if (account?.user) sync({ kind: "voice", id });
    else save("voice", id);
    preview(id);
  }
  const accents = (
    <div className="accents" aria-label="Giọng tiếng Việt">
      {ids
        .filter((id) => id.startsWith("vi-"))
        .map((id) => (
          <button
            key={id}
            aria-pressed={voice === id}
            onClick={() => chooseRegion(id)}
          >
            <Volume2 size={15} />
            {voices[id].title}
          </button>
        ))}
    </div>
  );
  function open(p: Panel | null) {
    setLookup(null);
    setMenu("");
    setPanel(p);
    stopVoice();
  }
  function practice(i: number) {
    setSkill(i);
    open("Bài tập");
  }
  function changeLevel(i: number) {
    setLevel(i);
    setWord(0);
    save(code + ".level", i);
  }
  function choose(c: Lang) {
    setCode(c);
    setLevel(savedLevel(c));
    setMenu("");
    setWord(0);
    setQuery("");
    save("language", c);
    stopVoice();
  }
  function dictionary(t = "") {
    setQuery(t);
    open("Từ điển");
  }
  function toggle(w: Word) {
    const id = code + w.word;
    const b = bookmarks.includes(id)
      ? bookmarks.filter((x) => x !== id)
      : [...bookmarks, id];
    setBookmarks(b);
    if (account?.user) sync({ kind: "bookmark", id, active: b.includes(id) });
    else save("bookmarks", b);
  }
  function speak(w: Word) {
    return (
      <button
        className="round accent"
        aria-label={"Nghe " + w.word}
        onClick={() => listen(w.word, lang.voice)}
      >
        <Volume2 size={19} />
      </button>
    );
  }
  function mark(w: Word) {
    let active = bookmarks.includes(code + w.word);
    return (
      <button
        aria-label={active ? "Bỏ lưu từ" : "Lưu từ"}
        className="round"
        onClick={() => toggle(w)}
      >
        <Bookmark size={19} fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  function detail(w: Word) {
    return (
      <section className="detail" key={w.word}>
        <div className="row">
          <h3 lang={code}>{w.word}</h3>
          {speak(w)}
          <span className="grow" />
          {mark(w)}
        </div>
        <p>
          {w.sound} · <b>{w.meaning}</b>
        </p>
        <div className="row">
          <b lang={code}>{w.example}</b>
          <button
            className="round"
            aria-label="Nghe ví dụ"
            onClick={() => listen(w.example, lang.voice)}
          >
            <Volume2 size={18} />
          </button>
        </div>
        <p>{w.translation}</p>
        <div className="note">
          <Lightbulb size={19} />
          {w.hint}
        </div>
      </section>
    );
  }
  function searchBox(inModal = false) {
    const fromSound = inModal && lookup !== null;
    return (
      <form
        className="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (!inModal) dictionary(query);
        }}
      >
        <Search size={20} />
        <input
          type="search"
          aria-label="Tra từ"
          placeholder={
            code === "ja"
              ? "Nhập từ, kanji, romaji hoặc nghĩa tiếng Việt…"
              : "Nhập từ, phiên âm hoặc nghĩa tiếng Việt…"
          }
          value={fromSound ? lookup : query}
          onKeyDown={(e) => {
            if (fromSound && e.key === "Escape" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              setLookup(null);
            }
          }}
          onChange={(e) =>
            fromSound ? setLookup(e.target.value) : setQuery(e.target.value)
          }
        />
        <button aria-label="Tìm kiếm" type="submit">
          {inModal ? <Search size={20} /> : <ArrowRight size={21} />}
        </button>
      </form>
    );
  }
  function dictionaryContent() {
    const term = (lookup ?? query).trim(),
      search = normalize(term);
    const exact = all.find(
      (w) => w.word.toLowerCase() === term.normalize().toLowerCase(),
    );
    const gloss = !exact && term ? findSoundWord(code, term) : undefined;
    const matches = all.filter(
      (w) =>
        w !== exact &&
        [w.word, w.sound, w.meaning, w.example].some((x) =>
          normalize(x).includes(search),
        ),
    );
    return (
      <>
        {searchBox(true)}
        <a
          className="link spaced"
          href={lang.url + encodeURIComponent(term || current.word)}
          target="_blank"
          rel="noreferrer"
        >
          Tra “{term || current.word}” trên {lang.dict}
          <ExternalLink size={16} />
        </a>
        {exact && detail(exact)}
        {gloss && (
          <section className="detail">
            <h3 lang={code}>{gloss.word}</h3>
            <p>
              {gloss.reading &&
                gloss.reading !== gloss.word &&
                gloss.reading + " · "}
              <b>{gloss.meaning}</b>
            </p>
          </section>
        )}
        {!exact && !gloss && !matches.length && (
          <p>
            Chưa có từ này trong bài học. Hãy tra thêm trên {lang.dict} qua liên
            kết phía trên.
          </p>
        )}
        {matches.map(detail)}
      </>
    );
  }
  const extra = code === "ja" && (
    <section className="supplement">
      <h3>Bổ sung</h3>
      <button className="list" onClick={() => open("Tiếng Nhật học đường")}>
        <BookOpenText aria-hidden />
        <span>
          Tiếng Nhật học đường
          <small>
            <span lang="ja">{japaneseBook.title}</span> · Luyện nghe{" "}
            {supplement.length} câu
          </small>
        </span>
        <ChevronRight aria-hidden />
      </button>
    </section>
  );
  const options = skills.map((s, i) => (
    <button key={i} className="list" onClick={() => practice(i)}>
      <img src={"/" + i + ".webp"} width="46" alt="" />
      <span>
        Luyện {s.toLowerCase()}
        <small>
          {unit.length} câu · {label}
        </small>
      </span>
      {progress.includes(key + i) ? <Check /> : <ChevronRight />}
    </button>
  ));
  const completed = () => {
    const p = Array.from(new Set([...progress, key + skill]));
    setProgress(p);
    if (account?.user) sync({ kind: "finish", id: code + "-" + level, skill });
    else save("progress", p);
  };
  return (
    <div className={"site " + code + (paused ? " paused" : "")}>
      <header ref={header}>
        <div className="wrap top">
          <a href="#" className="logo" onClick={() => open(null)}>
            <img src="/icon.svg" alt="" />
            Hidro<span>Ya</span>
          </a>
          <nav className={menu === "nav" ? "expanded" : ""}>
            <a href="#" className="active" onClick={() => open(null)}>
              Trang chủ
            </a>
            {nav.map((p) => (
              <button
                key={p}
                onClick={() => (p === "Từ điển" ? dictionary() : open(p))}
              >
                {p}
              </button>
            ))}
            <button
              className="onlySmall"
              onClick={() => open("Thông tin cá nhân")}
            >
              Thông tin cá nhân
            </button>
          </nav>
          <div className="right">
            <div className="chooser">
              <button
                aria-label={"Chọn ngôn ngữ, tiếng " + lang.name}
                className="select"
                aria-expanded={menu === "lang"}
                onClick={() => setMenu(menu === "lang" ? "" : "lang")}
              >
                <Flag code={code} />
                <span>Tiếng {lang.name}</span>
                <ChevronDown size={16} />
              </button>
              {menu === "lang" && (
                <div className="choices">
                  {codes.map((c) => (
                    <button key={c} onClick={() => choose(c)}>
                      <Flag code={c} />
                      Tiếng {languages[c].name}
                      {c === code && <Check size={16} />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              className="primary login"
              aria-label="Thông tin cá nhân"
              onClick={() =>
                open(account?.user ? "Thông tin cá nhân" : "Đăng nhập")
              }
            >
              {account?.user ? (
                <CircleUserRound size={19} />
              ) : (
                <UserRound size={18} />
              )}
              <span>{account?.user ? "Cá nhân" : "Đăng nhập"}</span>
            </button>
            <button
              className="onlySmall"
              aria-label="Menu"
              onClick={() => setMenu(menu === "nav" ? "" : "nav")}
            >
              {menu === "nav" ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <section className="hero">
          <div
            className="scene"
            role="img"
            aria-label={lang.scene}
            style={{ backgroundImage: "url(/" + code + ".webp)" }}
          />
          <FallingLeaves key={code} code={code} />
          <div className="wrap intro">
            <div className="hello" lang={code}>
              {lang.greet}
              {code === "vi" ? (
                <i className="banner" aria-hidden>
                  ★
                </i>
              ) : (
                <span>✿</span>
              )}
            </div>
            <h1>
              Học <em>tiếng {lang.name}</em>
            </h1>
            <p>
              {code === "vi"
                ? "Khám phá tiếng Việt qua lời nói, câu chuyện và văn hóa Việt Nam."
                : "Mỗi ngày một chút, từng bước chinh phục tiếng " +
                  lang.name +
                  " cùng HidroYa."}
            </p>
            <div className="row actions">
              <button
                className="primary"
                onClick={() =>
                  practice(
                    Math.max(
                      0,
                      skills.findIndex((_, i) => !progress.includes(key + i)),
                    ),
                  )
                }
              >
                {done > 0 && done < 4 ? "Học tiếp" : "Bắt đầu học"}{" "}
                <ArrowRight size={19} />
              </button>
              <button
                className="secondary"
                onClick={() => open("Lộ trình học")}
              >
                <Map size={19} />
                Lộ trình học
              </button>
            </div>
          </div>
          {motionControl}
        </section>
        <div className="wrap body">
          {syncMessage && (
            <p role="alert" className="note">
              {syncMessage}
            </p>
          )}
          <div className="sectionTop">
            <div className="headingAudio">
              <h2>
                <span className="titleIcon">
                  <GraduationCap size={28} />
                </span>
                Luyện tập kỹ năng
              </h2>
              <button
                className="voicePicker"
                onClick={() => open("Giọng đọc")}
                aria-label="Chọn và nghe thử giọng OmniVoice"
              >
                <Volume2 size={16} />
                {code === "vi" ? voices[voice].title : "OmniVoice"}
                <ChevronDown size={14} />
              </button>
            </div>
            <div className="levels">
              <span>{lang.exam || "Cấp độ"}</span>
              {lang.levels.map((l, i) => (
                <button
                  aria-pressed={level === i}
                  key={l}
                  onClick={() => changeLevel(i)}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div className="cards">
            {skills.map((s, i) => (
              <button
                key={i}
                className={"card c" + i}
                onClick={() => practice(i)}
              >
                <div>
                  <strong>{s}</strong>
                  <span lang={code}>
                    {code === "vi"
                      ? ["Nghe hiểu", "Phát âm", "Đọc hiểu", "Chính tả"][i]
                      : lang.words.split(" ")[i]}
                  </span>
                </div>
                <img alt="" src={"/" + i + ".webp"} />
                <div className="target">
                  {progress.includes(key + i) ? (
                    <Check size={18} />
                  ) : (
                    <ArrowRight size={18} />
                  )}
                </div>
              </button>
            ))}
          </div>
          <div className="features">
            <section className="box">
              <div className="row">
                <h3>
                  <Languages />
                  Tra từ nhanh
                </h3>
                <span className="grow" />
                <button className="link" onClick={() => open("Sổ tay")}>
                  <Bookmark size={16} />
                  Đã lưu
                </button>
              </div>
              {searchBox()}
              <div className="quick">
                Gợi ý{" "}
                {unit.map((w) => (
                  <button
                    key={w.word}
                    onClick={() => dictionary(w.word)}
                    lang={code}
                  >
                    {w.word}
                  </button>
                ))}
              </div>
            </section>
            <section className="box vocab">
              <div className="row">
                <h3>
                  <Sparkles />
                  Từ vựng hôm nay
                </h3>
                <span className="grow" />
                <button
                  aria-label="Từ trước"
                  onClick={() => setWord((word + 2) % 3)}
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  aria-label="Từ tiếp"
                  onClick={() => setWord((word + 1) % 3)}
                >
                  <ChevronRight size={20} />
                </button>
              </div>
              <div className="row today">
                <button onClick={() => open("Từ vựng")} lang={code}>
                  {current.word}
                </button>
                {speak(current)}
                <span className="grow" />
                {mark(current)}
              </div>
              <div className="definition">
                {current.sound} <span>•</span> {current.meaning}
              </div>
            </section>
          </div>
          <div className="tools">
            <button onClick={() => open("Luyện phát âm")}>
              <Mic />
              Luyện phát âm
              <ChevronRight />
            </button>
            <button onClick={() => open("Từ vựng")}>
              <BookOpenText />
              Từ vựng & mẫu câu
              <ChevronRight />
            </button>
            <button onClick={() => open("Tài liệu ôn thi")}>
              <LibraryBig />
              Tài liệu ôn thi
              <ChevronRight />
            </button>
          </div>
          {extra}
        </div>
      </main>
      <footer>
        <div className="wrap row">
          <span>© 2026 HidroYa</span>
          <span className="grow" />
          <button onClick={() => open("Giới thiệu")}>Giới thiệu</button>
          <button onClick={() => open("Thông tin cá nhân")}>
            Thông tin cá nhân
          </button>
        </div>
      </footer>
      {panel && (
        <Modal
          key={panel}
          motionControl={showJourney && motionControl}
          title={
            panel === "Bài tập"
              ? "Luyện " + skills[skill].toLowerCase() + " · " + label
              : panel
          }
          close={() => open(null)}
        >
          {showJourney && <Journey code={code} />}
          {panel === "Giọng đọc" && (
            <>
              <div className="voiceSample">
                <Headphones size={27} />
                <div>
                  <b>OmniVoice · Tiếng {lang.name}</b>
                  <small>{voices[speaker].title}</small>
                </div>
              </div>
              <p lang={code}>{voices[speaker].demo}</p>
              {code === "vi" ? (
                <>
                  <p>
                    Chọn vùng để nghe cùng một câu và dùng giọng này trong bài
                    học.
                  </p>
                  {accents}
                  <small>
                    Giọng tổng hợp thử nghiệm. Cách phát âm có thể khác giữa các
                    địa phương.
                  </small>
                </>
              ) : (
                <button className="primary" onClick={() => preview(speaker)}>
                  <Volume2 size={18} /> Nghe thử
                </button>
              )}
              <button
                className="list spaced"
                onClick={() => open("Luyện phát âm")}
              >
                <Mic size={18} />
                Luyện phát âm
                <ChevronRight />
              </button>
            </>
          )}
          {code === "vi" &&
            [
              "Bài tập",
              "Từ vựng",
              "Từ điển",
              "Luyện phát âm",
              "Sổ tay",
            ].includes(panel) &&
            accents}
          {(panel === "Thông tin cá nhân" || panel === "Đăng nhập") && (
            <Profile account={account} error={error} update={setAccount} />
          )}
          {panel === "Tiếng Nhật học đường" && code === "ja" && (
            <SchoolReview lines={supplement} />
          )}
          {panel === "Giới thiệu" && (
            <>
              <p>
                HidroYa giúp bạn học tiếng Nhật, Trung, Anh và Việt qua những
                buổi luyện ngắn. Chọn trình độ, nghe mẫu, tự ghi âm, đọc hiểu
                rồi viết lại từ vừa học.
              </p>
              <p>
                Mỗi cấp độ đang có một bài mẫu gồm ba từ. Các bài luyện bổ trợ
                không mô phỏng điểm thi. Khi đăng nhập, tiến độ, sổ tay và giọng
                tiếng Việt được đồng bộ theo tài khoản. Khi học thử, dữ liệu
                được lưu trong trình duyệt.
              </p>
              {code === "ja" && (
                <p>
                  Trong mục Bổ sung, chọn{" "}
                  <button
                    className="link"
                    onClick={() => open("Tiếng Nhật học đường")}
                  >
                    Tiếng Nhật học đường
                  </button>{" "}
                  để luyện hội thoại. Kết quả bài này được tính riêng với JLPT.
                </p>
              )}
              {code === "vi" && (
                <p>Chủ đề biển đảo lấy cảm hứng từ Hoàng Sa và Trường Sa.</p>
              )}
              <button className="primary" onClick={() => open("Lộ trình học")}>
                Xem lộ trình <ArrowRight />
              </button>
            </>
          )}
          {panel === "Lộ trình học" && (
            <>
              <p>Tiếng {lang.name} · Chọn bài để luyện cả bốn kỹ năng.</p>
              {lang.levels.map((l, i) => (
                <button
                  key={l}
                  className="list"
                  onClick={() => {
                    changeLevel(i);
                    open("Ôn luyện");
                  }}
                >
                  <b>
                    {lang.exam} {l}
                  </b>
                  <span>
                    {all
                      .slice(3 * i, 3 * i + 3)
                      .map((w) => w.word)
                      .join(" · ")}
                    <small>
                      {
                        skills.filter((_, j) =>
                          progress.includes(code + "-" + i + "-" + j),
                        ).length
                      }
                      /4 kỹ năng
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
              {extra}
            </>
          )}
          {(panel === "Ôn luyện" || panel === "Tài liệu ôn thi") && (
            <>
              <p>
                Tiếng {lang.name} · {label} · Hoàn thành {done}/4 kỹ năng
              </p>
              {options}
              <button className="list" onClick={() => open("Luyện phát âm")}>
                <Mic />
                {code === "ja"
                  ? "Bảng kana và khẩu hình 3D / 2D"
                  : code === "zh"
                    ? "Pinyin và khẩu hình 3D / 2D"
                    : "Bảng chữ cái và khẩu hình 3D / 2D"}
                <ChevronRight />
              </button>
              <button className="list" onClick={() => open("Từ vựng")}>
                <BookOpen />
                Từ vựng và mẫu câu
                <ChevronRight />
              </button>
              {panel === "Tài liệu ôn thi" && (
                <>
                  <a
                    className="list"
                    href={lang.resource}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {lang.res}
                    <ExternalLink />
                  </a>
                  {code === "en" && (
                    <a
                      className="list"
                      href="https://www.ets.org/toeic/test-takers/prepare.html"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Đề mẫu TOEIC <ExternalLink />
                    </a>
                  )}
                  {code === "zh" && (
                    <a
                      className="list"
                      href="https://admin.chinesetest.cn/userfiles/file/HSK/level7-9/HSK7-9.pdf"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Đề mẫu HSK 7–9 <ExternalLink />
                    </a>
                  )}
                </>
              )}
              <button
                className="link spaced"
                onClick={() => open("Lộ trình học")}
              >
                Đổi cấp độ <ArrowRight size={17} />
              </button>
              {panel === "Ôn luyện" && extra}
            </>
          )}
          {panel === "Luyện phát âm" && (
            <Pronounce
              code={code}
              onLookup={(word) => {
                stopVoice();
                setLookup(word);
              }}
            />
          )}
          {panel === "Bài tập" && (
            <Practice
              key={skill}
              skill={skill}
              lang={lang}
              unit={unit}
              onComplete={completed}
              next={() =>
                skill === 3 ? open("Ôn luyện") : practice(skill + 1)
              }
              pronounce={() => open("Luyện phát âm")}
            />
          )}
          {panel === "Từ vựng" && (
            <>
              {[current, ...unit.filter((w) => w !== current)].map(detail)}
              <button className="primary" onClick={() => practice(0)}>
                Luyện nghe <Headphones size={18} />
              </button>
            </>
          )}
          {panel === "Sổ tay" && (
            <>
              {all.filter((w) => bookmarks.includes(code + w.word)).map(detail)}
              {!all.some((w) => bookmarks.includes(code + w.word)) && (
                <p>
                  Chưa lưu từ tiếng {lang.name} nào. Bấm biểu tượng dấu trang
                  bên cạnh từ để lưu vào sổ tay.
                </p>
              )}
              <button className="link" onClick={() => dictionary()}>
                Tra từ <Search size={17} />
              </button>
            </>
          )}
          {panel === "Từ điển" && dictionaryContent()}
        </Modal>
      )}
      {panel === "Luyện phát âm" && lookup !== null && (
        <Modal title="Từ điển" close={() => setLookup(null)}>
          <button className="link lookup-back" onClick={() => setLookup(null)}>
            <ChevronLeft size={17} />
            Quay lại luyện phát âm
          </button>
          {dictionaryContent()}
        </Modal>
      )}
    </div>
  );
}
