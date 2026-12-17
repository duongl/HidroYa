"use client";
import {
  ArrowLeft,
  ShieldCheck,
  LockKeyhole,
  LockKeyholeOpen,
} from "lucide-react";
import { useEffect, useState } from "react";
import { lessonLabel } from "@/study";
type Student = {
  id: string;
  name: string;
  admin: boolean;
  locked: boolean;
  created: string;
  finished: { lesson: string; date: string; count: number }[];
  drafts: { lesson: string; pos: number; done: boolean; date: string }[];
};
const day = (s: string) => new Date(s).toLocaleDateString("vi-VN");
export default function Admin() {
  const [data, setData] = useState<{ more: boolean; accounts: Student[] }>(),
    [page, setPage] = useState(0),
    [rev, setRev] = useState(0),
    [status, setStatus] = useState("Đang kiểm tra quyền…"),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    setData(undefined);
    fetch("/api/admin?page=" + page)
      .then(async (res) => {
        if (!res.ok) {
          if (active)
            setStatus(
              res.status === 403
                ? "Chỉ quản trị viên HidroYa được truy cập."
                : "Chưa tải được danh sách.",
            );
          return;
        }
        const json = await res.json();
        if (active) {
          setData(json);
          setStatus("");
        }
      })
      .catch(() => {
        if (active) setStatus("Lỗi kết nối.");
      });
    return () => {
      active = false;
    };
  }, [page, rev]);
  async function toggle(u: Student) {
    if (
      !confirm(
        (u.locked ? "Mở khóa" : "Khóa") +
          " tài khoản " +
          (u.name || u.id.slice(0, 8)) +
          "?",
      )
    )
      return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: u.id, locked: !u.locked }),
      });
      if (!res.ok) throw Error();
      setRev((r) => r + 1);
    } catch {
      setStatus("Không thể đổi trạng thái tài khoản.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="site dashboard en">
      <div className="dash-wrap">
        <div className="dash-bar">
          <a href="/ca-nhan" className="link">
            <ArrowLeft size={16} />
            Trang cá nhân
          </a>
          <span className="link">
            <ShieldCheck />
            HidroYa
          </span>
        </div>
        <h1>Quản lý tài khoản</h1>
        <p role="status">{status}</p>
        {data?.accounts.map((u) => (
          <section className="box student" key={u.id}>
            <div className="dash-bar">
              <div>
                <h2>{u.name || "Học viên"}</h2>
                <small>
                  #{u.id.slice(0, 8)} · Tham gia {day(u.created)} ·{" "}
                  {u.admin
                    ? "Quản trị viên"
                    : u.locked
                      ? "Đã khóa"
                      : "Hoạt động"}
                </small>
              </div>
              {!u.admin && (
                <button
                  className="secondary"
                  disabled={busy}
                  onClick={() => toggle(u)}
                >
                  {u.locked ? (
                    <>
                      <LockKeyholeOpen size={16} />
                      Mở khóa
                    </>
                  ) : (
                    <>
                      <LockKeyhole size={16} />
                      Khóa
                    </>
                  )}
                </button>
              )}
            </div>
            <details>
              <summary>
                Đang học {u.drafts.filter((d) => !d.done).length} · Đã xong{" "}
                {u.finished.length +
                  u.drafts.filter(
                    (d) =>
                      (d.lesson.startsWith("ja-school") ||
                        d.lesson.endsWith("-review")) &&
                      d.done,
                  ).length}
              </summary>
              {u.drafts
                .filter(
                  (d) =>
                    !d.done ||
                    d.lesson.startsWith("ja-school") ||
                    d.lesson.endsWith("-review"),
                )
                .map((d) => (
                  <p key={d.lesson}>
                    {lessonLabel(d.lesson)} ·{" "}
                    {d.done ? "Đã xong" : "Câu " + (d.pos + 1)} · {day(d.date)}
                  </p>
                ))}
              {u.finished.map((d) => (
                <p key={d.lesson}>
                  {lessonLabel(d.lesson)} · Hoàn thành {d.count} lần ·{" "}
                  {day(d.date)}
                </p>
              ))}
              {!u.drafts.length && !u.finished.length && (
                <p>Chưa có hoạt động học tập.</p>
              )}
            </details>
          </section>
        ))}
        {data && (
          <div className="dash-bar">
            <button disabled={!page} onClick={() => setPage(page - 1)}>
              Trang trước
            </button>
            <b>{page + 1}</b>
            <button disabled={!data.more} onClick={() => setPage(page + 1)}>
              Trang sau
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
