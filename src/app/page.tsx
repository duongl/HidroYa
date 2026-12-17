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
  ExternalLink,
  GraduationCap,
  Headphones,
  Languages,
  LibraryBig,
  Lightbulb,
  Map as MapIcon,
  House,
  Info,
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
import { useDictionary, type Extended } from "./search";
import type { Draft } from "@/study";
import { MemberButton, Profile, type Account } from "./profile";
import { Review, type ReviewWord } from "./review";
import { Practice } from "./practice";
import { Pronounce } from "./pronounce";
import { soundGlossary } from "@/sound-words";
import { nextWord, readingOf, type Entry } from "@/dictionary";

import { listen, stopVoice, preview, applyCatalog, setRegion } from "./player";
import { chat, voices, ids, type Speaker } from "@/voices";

type Panel =
  | "Bắt đầu học"
  | "Ôn từ theo chủ đề"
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
import { SchoolMenu, SchoolUnit } from "./school-unit";
import { schoolInfo, schoolTotal } from "@/school";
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
  back,
  close,
  motionControl,
  children,
}: {
  title: string;
  back?: () => void;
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
      className={
        title === "Luyện phát âm"
          ? "pronunciation"
          : title === "Đăng nhập"
            ? "login-modal"
            : title === "Tiếng Nhật học đường"
              ? "school-modal"
              : undefined
      }
      ref={ref}
      aria-labelledby={titleId}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <div className="modalTitle">
          {back && (
            <button className="back-link" onClick={back} aria-label="Quay lại">
              <ChevronLeft size={19} />
            </button>
          )}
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
const glossaries = Object.fromEntries(
  codes.map((c) => {
    const primary = new Set(lexicon(c).map((w) => w.word));
    return [c, soundGlossary(c).filter((w) => !primary.has(w.word))];
  }),
) as Record<Lang, ReturnType<typeof soundGlossary>>;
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
  const [trail, setTrail] = useState<Panel[]>([]),
    [selected, setSelected] = useState(false),
    [mouth, setMouth] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({}),
    [more, setMore] = useState<Extended[]>([]),
    [ready, setReady] = useState(false),
    [revision, setRevision] = useState(0);
  const [school, setSchool] = useState("");
  const [menu, setMenu] = useState(""),
    [query, setQuery] = useState(""),
    [quick, setQuick] = useState(""),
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
  const [reviews, setReviews] = useState<ReviewWord[]>([]);
  const [supplement, setSupplement] = useState(() =>
    chat.map(([line, translation]) => ({ line, translation })),
  );
  const [syncMessage, setSyncMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const pending = useRef(Promise.resolve());
  const waiting = useRef(new Map<string, Record<string, unknown>>());
  const [writing, setWriting] = useState(0);

  const header = useRef<HTMLElement>(null);
  const lang = languages[code],
    all = catalog[code] ?? lexicon(code),
    unit = all.slice(level * 3, level * 3 + 3),
    current = unit[word],
    label = [lang.exam, lang.levels[level]].filter(Boolean).join(" ");
  const key = code + "-" + level + "-",
    done = skills.filter((_, i) => progress.includes(key + i)).length;
  const entries: Entry[] = [
    ...all,
    ...glossaries[code],
    ...more.filter((w) => w.language === code),
  ];
  const saved = entries.filter((w) => bookmarks.includes(code + w.word));
  const term = lookup ?? (panel === "Từ điển" ? query : quick);
  const search = useDictionary(code, term, entries);
  const quickMatches = search.matches.slice(0, 4);
  const lesson = key + skill;
  const reviewId = key + "review";
  const pack = reviews.filter((w) => w.course_id === code + "-" + level);
  const reviewButton = pack.length === 6 && (
    <button className="list" onClick={() => open("Ôn từ theo chủ đề")}>
      <BookOpenText />
      <span>
        Ôn từ theo chủ đề
        <small>
          {pack[0].theme} ·{" "}
          {drafts[reviewId]?.done
            ? "Đã hoàn thành"
            : drafts[reviewId]
              ? "Tiếp tục câu " + (drafts[reviewId].pos + 1)
              : "6 từ"}
        </small>
      </span>
      <ChevronRight />
    </button>
  );
  useEffect(() => {
    const storageKey = key + "lastWord";
    const prev = read(storageKey);
    const selected = nextWord(
      unit.length,
      Number.isInteger(prev) ? prev : null,
    );
    save(storageKey, selected);
    setWord(selected);
  }, [key, unit.length]);
  useEffect(() => {
    const stored = read("language");
    if (codes.includes(stored)) {
      setCode(stored);
      setLevel(savedLevel(stored));
    }
    setMore(read("extended") || []);
    setDrafts(read("drafts") || {});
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
        setReviews(data.reviews || []);
        applyCatalog(data.audio);
        if (data.supplement?.length === chat.length)
          setSupplement(data.supplement);
        setCatalog(data.catalog);
      })
      .catch(() => {});
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const params = new URLSearchParams(location.search);
    if (params.has("start")) {
      setPanel("Bắt đầu học");
      history.replaceState(null, "", "/");
    }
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
        if (!data.user) {
          setReady(true);
          return;
        }
        setDrafts({});
        setMore([]);
        setProgress([]);
        setBookmarks([]);
        useVoice("vi-north");
        try {
          const res = await fetch("/api/study", { signal });
          if (!res.ok) throw Error();
          const remote = await res.json();
          if (signal.aborted) return;
          setDrafts(remote.drafts || {});
          setMore(remote.words || []);
          setBookmarks(remote.bookmarks);
          setReady(true);
          setProgress(remote.progress);
          useVoice(remote.voice || "vi-north");
        } catch {
          if (!signal.aborted)
            setSyncMessage("Chưa tải được dữ liệu học từ tài khoản.");
        }
      })
      .catch(() => {
        if (!signal.aborted) {
          setError("Chưa kết nối được máy chủ.");
          setReady(true);
        }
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
  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(location.search);
    const id = params.get("resume") || "";
    const language = (id.slice(0, 2) || params.get("book")) as Lang;
    if (!codes.includes(language)) return;
    choose(language);
    if (
      /^[a-z]{2}-[0-9]-review$/.test(id) &&
      languages[language].levels[Number(id[3])]
    ) {
      setLevel(Number(id[3]));
      setPanel("Ôn từ theo chủ đề");
    } else if (id === "ja-school" || schoolInfo(id)) {
      setSchool(id);
      setPanel("Tiếng Nhật học đường");
    } else if (
      /^[a-z]{2}-[0-9]-[0-3]$/.test(id) &&
      languages[language].levels[Number(id[3])]
    ) {
      setLevel(Number(id[3]));
      save(language + ".level", Number(id[3]));
      setSkill(Number(id[5]));
      setPanel("Bài tập");
    } else if (params.has("book")) setPanel("Sổ tay");
    history.replaceState(null, "", "/");
  }, [ready]);
  function sync(
    change: Record<string, unknown>,
    onSuccess?: () => void,
    onFailure?: () => void,
  ) {
    const slot = change.kind === "checkpoint" ? String(change.id) : "";
    if (slot) waiting.current.set(slot, change);
    setWriting((n) => n + 1);
    pending.current = pending.current
      .then(async () => {
        if (slot && waiting.current.get(slot) !== change) return;
        if (slot) waiting.current.delete(slot);
        const res = await fetch("/api/study", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(change),
          keepalive: true,
        });
        if (!res.ok) throw Error();
        setSyncMessage("");
        onSuccess?.();
      })
      .catch(() => {
        onFailure?.();
        setSyncMessage(
          "Chưa lưu được trên tài khoản. Hãy kiểm tra kết nối và thử lại.",
        );
      })
      .finally(() => setWriting((n) => n - 1));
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
    setSchool("");
    setLookup(null);
    setMenu("");
    if (p === "Thông tin cá nhân" && !account?.user) p = "Đăng nhập";
    if (p === "Thông tin cá nhân" && account?.user) {
      void pending.current.then(() => location.assign("/ca-nhan"));
      return;
    }
    if (p === "Bắt đầu học") setSelected(false);
    setTrail((old) =>
      p && panel && panel !== p ? [...old, panel] : p ? old : [],
    );
    setMouth(false);
    setPanel(p);
    stopVoice();
  }
  function practice(i: number) {
    setSkill(i);
    open("Bài tập");
  }
  function changeLevel(i: number) {
    setLevel(i);
    save(code + ".level", i);
  }
  function choose(c: Lang) {
    setCode(c);
    setLevel(savedLevel(c));
    setMenu("");
    setQuery("");
    setQuick("");
    save("language", c);
    stopVoice();
  }
  function dictionary(t = "") {
    setQuery(t);
    open("Từ điển");
  }
  function checkpoint(id: string, state?: Draft) {
    const values = { ...drafts };
    if (state) values[id] = state;
    else delete values[id];
    setDrafts(values);
    if (
      (state?.done || !state) &&
      !id.startsWith("ja-school") &&
      !id.endsWith("-review")
    ) {
      const next = state
        ? Array.from(new Set([...progress, id]))
        : progress.filter((x) => x !== id);
      setProgress(next);
      if (!account?.user) save("progress", next);
    }
    if (account?.user) {
      sync({ kind: state ? "checkpoint" : "reset", id, state });
    } else save("drafts", values);
  }
  useEffect(() => {
    if (ready && panel === "Bài tập" && !drafts[lesson])
      checkpoint(lesson, { pos: 0, answer: "", correct: false });
  }, [panel, lesson, ready]);
  function reset(id: string) {
    if (!confirm("Xóa tiến độ của bài này và học lại từ đầu?")) return;
    checkpoint(id);
    setRevision((x) => x + 1);
  }
  function toggle(w: Entry) {
    const id = code + w.word;
    const b = bookmarks.includes(id)
      ? bookmarks.filter((x) => x !== id)
      : [...bookmarks, id];
    setBookmarks(b);
    if ("language" in w) {
      const next = more.filter((item) => item.language + item.word !== id);
      if (b.includes(id)) next.push(w as Extended);
      setMore(next);
      if (!account?.user) save("extended", next);
    }
    if (account?.user) {
      setSaving(true);
      sync(
        { kind: "bookmark", id, active: b.includes(id) },
        () => setSaving(false),
        () => {
          setBookmarks(bookmarks);
          setMore(more);
          setSaving(false);
        },
      );
    } else save("bookmarks", b);
  }
  function speak(w: Entry) {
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
  function mark(w: Entry) {
    let active = bookmarks.includes(code + w.word);
    return (
      <button
        aria-label={active ? "Bỏ lưu từ" : "Lưu từ"}
        aria-pressed={active}
        disabled={saving || !account}
        className="round"
        onClick={() => toggle(w)}
      >
        <Bookmark size={19} fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  function detail(w: Entry) {
    if (!("sound" in w))
      return (
        <section className="detail" key={w.word}>
          <div className="row">
            <h3 lang={code}>{w.word}</h3>
            {speak(w)}
            <span className="grow" />
            {mark(w)}
          </div>
          <p>
            {w.reading && w.reading !== w.word && w.reading + " · "}
            <b>{w.meaning}</b>
          </p>
        </section>
      );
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
          if (!inModal) dictionary(quick);
        }}
      >
        <Search size={20} />
        <input
          type="search"
          aria-label="Tra từ"
          placeholder={
            code === "ja"
              ? "Nhập từ, kanji, romaji hoặc nghĩa tiếng Việt…"
              : code === "zh"
                ? "Chữ Hán, Pinyin (ni3hao3), nghĩa…"
                : "Nhập từ, phiên âm hoặc nghĩa tiếng Việt…"
          }
          value={fromSound ? lookup : inModal ? query : quick}
          onKeyDown={(e) => {
            if (fromSound && e.key === "Escape" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              setLookup(null);
            }
          }}
          onChange={(e) =>
            fromSound
              ? setLookup(e.target.value)
              : inModal
                ? setQuery(e.target.value)
                : setQuick(e.target.value)
          }
        />
        <button aria-label="Tìm kiếm" type="submit">
          {inModal ? <Search size={20} /> : <ArrowRight size={21} />}
        </button>
      </form>
    );
  }
  function dictionaryContent() {
    const term = (lookup ?? query).trim();
    const matches = term ? search.matches : all;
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
        <p>
          <a className="link" href="/nguon-tu-dien" target="_blank">
            Nguồn từ điển · EN là nghĩa tiếng Anh
          </a>
        </p>
        {search.loading && <small>Đang tra…</small>}
        {search.error && <small>Chưa tải được kho mở rộng.</small>}
        {!matches.length && !search.loading && (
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
            <span lang="ja">{japaneseBook.title}</span> · Bài 2–6 ·{" "}
            {schoolTotal} bài tập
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
          {drafts[key + i] && !drafts[key + i].done
            ? "Tiếp tục câu " + (drafts[key + i].pos + 1) + "/" + unit.length
            : unit.length + " câu"}{" "}
          · {label}
        </small>
      </span>
      {progress.includes(key + i) ? <Check /> : <ChevronRight />}
    </button>
  ));
  return (
    <div className={"site " + code + (paused ? " paused" : "")}>
      <header ref={header}>
        <div className="wrap top">
          <a href="#" className="logo" onClick={() => open(null)}>
            <img src="/icon.svg" alt="" />
            Hidro<span>Ya</span>
          </a>
          <nav aria-label="Điều hướng chính">
            <a href="#" className="active" onClick={() => open(null)}>
              <House size={20} aria-hidden />
              Trang chủ
            </a>
            {nav.map((p, i) => {
              const Icon = [Info, GraduationCap, LibraryBig, BookOpen][i];
              return (
                <button
                  key={p}
                  aria-label={p}
                  onClick={() => (p === "Từ điển" ? dictionary() : open(p))}
                >
                  <Icon size={20} aria-hidden />
                  {p === "Tài liệu ôn thi" ? (
                    <span>
                      Tài liệu<span className="nav-long"> ôn thi</span>
                    </span>
                  ) : (
                    p
                  )}
                </button>
              );
            })}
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
            {account?.user ? (
              <MemberButton
                account={account}
                open={() => open("Thông tin cá nhân")}
              />
            ) : (
              <button
                className="primary login"
                aria-label="Đăng nhập"
                onClick={() => open("Đăng nhập")}
              >
                <UserRound size={18} />
                <span>Đăng nhập</span>
              </button>
            )}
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
              <button className="primary" onClick={() => open("Bắt đầu học")}>
                Bắt đầu học <ArrowRight size={19} />
              </button>
              <button
                className="secondary"
                onClick={() => open("Lộ trình học")}
              >
                <MapIcon size={19} />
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
                aria-label="Nghe thử giọng"
              >
                <Volume2 size={16} />
                Nghe thử giọng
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
              {quick.trim() ? (
                <div className="instant" aria-live="polite">
                  {quickMatches.map((item) => (
                    <div className="row" key={item.word}>
                      <button
                        className="instant-word"
                        onClick={() => dictionary(item.word)}
                      >
                        <span>
                          <b lang={code}>{item.word}</b>{" "}
                          {readingOf(item) !== item.word && readingOf(item)}
                        </span>
                        <span>{item.meaning}</span>
                      </button>
                      {speak(item)}
                      {mark(item)}
                    </div>
                  ))}
                  {search.loading && <small>Đang tra…</small>}
                  {!quickMatches.length && !search.loading && (
                    <a
                      className="link"
                      target="_blank"
                      rel="noreferrer"
                      href={lang.url + encodeURIComponent(quick.trim())}
                    >
                      Chưa có trong kho. Tra trên {lang.dict}{" "}
                      <ExternalLink size={15} />
                    </a>
                  )}
                </div>
              ) : (
                <div className="quick">
                  Gợi ý{" "}
                  {unit.map((w) => (
                    <span className="word-pair" key={w.word}>
                      <button onClick={() => dictionary(w.word)} lang={code}>
                        {w.word}
                      </button>
                      {speak(w)}
                    </span>
                  ))}
                </div>
              )}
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
          <a href="/quyen-rieng-tu">Quyền riêng tư</a>
          <span className="grow" />
          <button onClick={() => open("Giới thiệu")}>Giới thiệu</button>
          <button onClick={() => open("Thông tin cá nhân")}>
            Thông tin cá nhân
          </button>
        </div>
      </footer>
      {panel && (
        <Modal
          key={panel + school}
          back={
            school
              ? () => setSchool("")
              : trail.length
                ? () => {
                    stopVoice();
                    setPanel(trail.at(-1)!);
                    setTrail(trail.slice(0, -1));
                  }
                : undefined
          }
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
                  <b>Nghe thử giọng · Tiếng {lang.name}</b>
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
            ["Bài tập", "Từ vựng", "Từ điển", "Sổ tay"].includes(panel) &&
            accents}
          {(panel === "Thông tin cá nhân" || panel === "Đăng nhập") && (
            <div className="signin">
              {account?.user ? (
                <a className="primary" href="/ca-nhan">
                  Trang cá nhân
                </a>
              ) : (
                <>
                  <div className="logo">
                    <img src="/icon.svg" alt="" />
                    Hidro<span>Ya</span>
                  </div>
                  <h3>Học tiếp trên mọi thiết bị</h3>
                  <Profile
                    account={account}
                    error={error}
                    update={setAccount}
                  />
                  <button className="secondary" onClick={() => open(null)}>
                    Học thử trước
                  </button>
                </>
              )}
            </div>
          )}
          {panel === "Bắt đầu học" && (
            <section className="start-flow">
              <p>
                Tiếng {lang.name} · {selected ? "Bước 2/2" : "Bước 1/2"}
              </p>
              <h3>Chọn cấp độ {lang.exam}</h3>
              <div className="step-levels">
                {lang.levels.map((l, i) => (
                  <button
                    key={l}
                    aria-pressed={selected && i === level}
                    onClick={() => {
                      changeLevel(i);
                      setSelected(true);
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
              {selected ? (
                <>
                  <h3>Bạn muốn luyện kỹ năng nào?</h3>
                  {options}
                </>
              ) : (
                <small>Chọn một cấp độ để xem các kỹ năng.</small>
              )}
            </section>
          )}
          {syncMessage && <small role="alert">{syncMessage}</small>}
          {writing > 0 && account?.user && (
            <small role="status">Đang lưu vào tài khoản…</small>
          )}
          {!ready &&
            (panel === "Bài tập" || panel === "Tiếng Nhật học đường") && (
              <p>Đang tải tiến độ…</p>
            )}
          {panel === "Ôn từ theo chủ đề" && ready && (
            <>
              <Review
                words={pack}
                locale={lang.voice}
                draft={drafts[reviewId]}
                save={(value) => checkpoint(reviewId, value)}
                lookup={setLookup}
              />
              {drafts[reviewId] && (
                <button className="link spaced" onClick={() => reset(reviewId)}>
                  Học lại từ đầu
                </button>
              )}
            </>
          )}
          {panel === "Tiếng Nhật học đường" &&
            code === "ja" &&
            ready &&
            (!school ? (
              <SchoolMenu drafts={drafts} select={setSchool} />
            ) : school !== "ja-school" ? (
              <SchoolUnit
                key={school + revision}
                id={school}
                draft={drafts[school]}
                save={(d) => checkpoint(school, d)}
                reset={() => reset(school)}
              />
            ) : (
              <>
                <SchoolReview
                  key={revision}
                  lines={supplement}
                  initial={drafts["ja-school"]}
                  checkpoint={(d) => checkpoint("ja-school", d)}
                />
                <button
                  className="link spaced"
                  onClick={() => reset("ja-school")}
                >
                  Học lại từ đầu
                </button>
              </>
            ))}
          {panel === "Giới thiệu" && (
            <>
              <p>
                HidroYa giúp bạn học tiếng Nhật, Trung, Anh và Việt qua những
                buổi luyện ngắn. Chọn trình độ, nghe mẫu, tự ghi âm, đọc hiểu
                rồi viết lại từ vừa học.
              </p>
              <p>
                Mỗi cấp có bài luyện bốn kỹ năng và sáu từ ôn theo chủ đề. Các
                bài luyện bổ trợ không mô phỏng điểm thi. Khi đăng nhập, tiến
                độ, sổ tay và giọng tiếng Việt được đồng bộ theo tài khoản. Khi
                học thử, dữ liệu được lưu trong trình duyệt.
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
                  để học từ, ngữ pháp và luyện theo sách. Kết quả tính riêng với
                  JLPT.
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
              <p>
                Tiếng {lang.name} · Bài luyện do HidroYa biên soạn. Mỗi cấp có 3
                từ luyện 4 kỹ năng và 6 từ ôn theo chủ đề.
              </p>
              <button className="link" onClick={() => open("Tài liệu ôn thi")}>
                Xem tài liệu thi <ChevronRight size={16} />
              </button>
              <p></p>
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
                      /4 kỹ năng ·{" "}
                      {
                        reviews.find((r) => r.course_id === code + "-" + i)
                          ?.theme
                      }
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
              {reviewButton}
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
              accents={code === "vi" ? accents : null}
              code={code}
              onLookup={(word) => {
                stopVoice();
                setLookup(word);
              }}
            />
          )}
          {panel === "Bài tập" && ready && (
            <>
              <Practice
                key={lesson + "-" + revision}
                initial={drafts[lesson]}
                checkpoint={(d) => checkpoint(lesson, d)}
                skill={skill}
                lang={lang}
                unit={unit}

                next={() =>
                  skill === 3 ? open("Ôn luyện") : practice(skill + 1)
                }
                pronounce={() => setMouth(true)}
              />
              <div className="lesson-end">
                <button className="link" onClick={() => reset(lesson)}>
                  Học lại từ đầu
                </button>
                <button className="link" onClick={() => setMouth(true)}>
                  Bảng phát âm
                </button>
              </div>
            </>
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
              <p>
                Tiếng {lang.name} · {saved.length} từ{" "}
                {account?.user ? "trong tài khoản" : "trên máy này"}
              </p>
              {saved.map(detail)}
              {!saved.length && (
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
      {mouth && (
        <Modal
          title="Luyện phát âm"
          close={() => setMouth(false)}
          back={() => setMouth(false)}
          motionControl={motionControl}
        >
          <button className="link" onClick={() => setMouth(false)}>
            <ChevronLeft size={17} />
            Quay lại luyện {skills[skill].toLowerCase()}
          </button>
          <Pronounce
            accents={code === "vi" ? accents : null}
            code={code}
            onLookup={(w) => {
              stopVoice();
              setLookup(w);
            }}
          />
        </Modal>
      )}
      {(mouth || panel === "Luyện phát âm" || panel === "Ôn từ theo chủ đề") &&
        lookup !== null && (
          <Modal title="Từ điển" close={() => setLookup(null)}>
            <button
              className="link lookup-back"
              onClick={() => setLookup(null)}
            >
              <ChevronLeft size={17} />
              {panel === "Ôn từ theo chủ đề"
                ? "Quay lại ôn từ"
                : "Quay lại luyện phát âm"}
            </button>
            {dictionaryContent()}
          </Modal>
        )}
    </div>
  );
}
