"use client";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  BookMarked,
  ChevronRight,
  Pencil,
  ShieldCheck,
  LogOut,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";
import { Profile, type Account } from "../profile";
import { codes, languages, type Lang } from "@/data";
import { lessonLabel, type Study } from "@/study";
export default function Personal() {
  const [account, setAccount] = useState<Account | null>(null),
    [study, setStudy] = useState<Study>(),
    [language, setLanguage] = useState<Lang>("ja"),
    [edit, setEdit] = useState(false),
    [error, setError] = useState(""),
    [guest, setGuest] = useState<string[]>([]),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/profile");
        if (!res.ok) throw Error();
        const data = await res.json();
        if (!active) return;
        setAccount(data);
        if (data.user) {
          const response = await fetch("/api/study");
          if (!response.ok) throw Error();
          const info = await response.json();
          if (!active) return;
          setStudy(info);
          const saved = JSON.parse(
            localStorage.getItem("hy.bookmarks") || "[]",
          );
          if (Array.isArray(saved))
            setGuest(
              saved.filter((id: string) => !info.bookmarks.includes(id)),
            );
        }
      } catch {
        if (active) setError("Không tải được dữ liệu. Hãy thử lại.");
      }
    }
    try {
      const c = JSON.parse(localStorage.getItem("hy.language") || "null");
      if (codes.includes(c)) setLanguage(c);
    } catch {}
    void load();
    return () => {
      active = false;
    };
  }, []);
  async function importWords() {
    setBusy(true);
    try {
      const response = await fetch("/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "import", entries: guest }),
      });
      if (!response.ok) throw Error();
      localStorage.removeItem("hy.bookmarks");
      localStorage.removeItem("hy.extended");
      location.reload();
    } catch {
      setError("Chưa nhập được sổ tay.");
      setBusy(false);
    }
  }
  const user = account?.user;
  const current = Object.entries(study?.drafts || {}).filter(
    ([, d]) => !d.done,
  );
  const finished = Array.from(
    new Set([
      ...(study?.progress || []),
      ...Object.keys(study?.drafts || {}).filter((k) => study?.drafts[k].done),
    ]),
  );
  return (
    <main className={"site dashboard " + language}>
      <div className="dash-wrap">
        <div className="dash-bar">
          <a className="link" href="/">
            <ArrowLeft size={17} /> Trang chủ
          </a>
          {account?.admin && (
            <a className="link" href="/admin">
              <ShieldCheck size={18} />
              Quản trị
            </a>
          )}
          {user && (
            <button
              className="link"
              onClick={async () => {
                if ((await fetch("/api/profile", { method: "DELETE" })).ok)
                  location.replace("/");
                else setError("Chưa đăng xuất được.");
              }}
            >
              <LogOut size={16} />
              Đăng xuất
            </button>
          )}
        </div>
        {error && <p role="alert">{error}</p>}
        {!user ? (
          <div className="box signin">
            <h2>Trang cá nhân</h2>
            <Profile account={account} error={error} update={setAccount} />
          </div>
        ) : (
          <>
            <section className="bio">
              <div
                className="cover"
                style={{ backgroundImage: "url(/" + language + ".webp)" }}
              />
              <div className="bio-body">
                <div className="portrait">
                  {user.avatar ? (
                    <img src={user.avatar} alt="Ảnh đại diện" />
                  ) : (
                    (user.name || "H").trim()[0]
                  )}
                </div>
                <div>
                  <small>Góc học tập của bạn</small>
                  <h1>{user.name || "Học viên HidroYa"}</h1>
                </div>
                <button
                  className="secondary"
                  onClick={() => setEdit(!edit)}
                  aria-expanded={edit}
                >
                  <Pencil size={16} />
                  {edit ? "Đóng chỉnh sửa" : "Chỉnh sửa"}
                </button>
              </div>
              {edit && (
                <div className="edit">
                  <Profile
                    account={account}
                    error=""
                    update={(v) => {
                      setAccount({ ...account, ...v });
                      setEdit(false);
                    }}
                  />
                </div>
              )}
            </section>
            {study ? (
              <>
                <div className="stats">
                  {[
                    [current.length, "Đang học"],
                    [finished.length, "Hoàn thành"],
                    [study.bookmarks.length, "Từ đã lưu"],
                  ].map(([n, t]) => (
                    <div key={t}>
                      <b>{n}</b>
                      {t}
                    </div>
                  ))}
                </div>
                <div className="dash-grid">
                  <section className="box">
                    <h2>
                      <PlayCircle />
                      Học tiếp
                    </h2>
                    {current.map(([id, d]) => (
                      <a className="list" key={id} href={"/?resume=" + id}>
                        <span>
                          {lessonLabel(id)}
                          <small>
                            Câu {d.pos + 1}/
                            {id === "ja-school"
                              ? 4
                              : id.endsWith("-review")
                                ? 6
                                : 3}
                            {d.score !== undefined
                              ? " · Khớp " + d.score + "%"
                              : ""}
                          </small>
                        </span>
                        <ChevronRight />
                      </a>
                    ))}
                    {!current.length && (
                      <p>
                        Bạn không có bài nào đang học dở.{" "}
                        <a className="link" href="/?start=1">
                          Chọn bài mới
                        </a>
                      </p>
                    )}
                    <h2>
                      <CheckCircle2 />
                      Đã hoàn thành
                    </h2>
                    {!finished.length && (
                      <p>Hoàn thành một kỹ năng để xem lại tại đây.</p>
                    )}
                    {finished.map((id) => (
                      <a key={id} className="list" href={"/?resume=" + id}>
                        {lessonLabel(id)}
                        <ChevronRight />
                      </a>
                    ))}
                  </section>
                  <section className="box saved-account">
                    <h2>
                      <BookMarked />
                      Sổ tay
                    </h2>
                    {codes.map((c) => (
                      <a className="list" key={c} href={"/?book=" + c}>
                        <span>
                          <b>{languages[c].native}</b>
                          <small>
                            Tiếng {languages[c].name} ·{" "}
                            {
                              study.bookmarks.filter((w) => w.startsWith(c))
                                .length
                            }{" "}
                            từ
                          </small>
                        </span>
                        <ChevronRight />
                      </a>
                    ))}
                    {guest.length > 0 && (
                      <button
                        className="secondary"
                        disabled={busy}
                        onClick={importWords}
                      >
                        Nhập {guest.length} từ đã lưu trên máy
                      </button>
                    )}
                  </section>
                </div>
              </>
            ) : (
              !error && <p>Đang đồng bộ tiến độ…</p>
            )}
          </>
        )}
      </div>
    </main>
  );
}
