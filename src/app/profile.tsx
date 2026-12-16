import { useState } from "react";
import { LogIn, LogOut, ShieldCheck } from "lucide-react";
const fields = {
  name: "Họ và tên",
  birthday: "Ngày sinh",
  phone: "Số điện thoại",
  citizen: "Căn cước công dân",
  address: "Địa chỉ nhà",
};
export type User = Record<keyof typeof fields | "avatar", string>;
export type Account = { configured: boolean; user?: User };
async function shrink(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 5000000
  )
    throw Error();
  const img = await createImageBitmap(file),
    c = document.createElement("canvas");
  c.width = c.height = 240;
  const side = Math.min(img.width, img.height);
  c.getContext("2d")!.drawImage(
    img,
    (img.width - side) / 2,
    (img.height - side) / 2,
    side,
    side,
    0,
    0,
    240,
    240,
  );
  img.close();
  return c.toDataURL("image/webp", 0.8);
}
export function Profile({
  account,
  error,
  update,
}: {
  account: Account | null;
  error: string;
  update: (a: Account) => void;
}) {
  const [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false),
    [avatar, setAvatar] = useState<string>();
  if (!account) return <p>{error || "Đang kết nối…"}</p>;
  if (!account.user)
    return (
      <>
        <p>
          Đăng nhập bằng Google để đồng bộ sổ tay, tiến độ học và giọng đọc trên
          các thiết bị.
        </p>
        {error && <p>{error}</p>}
        {account.configured ? (
          <a className="primary google-login" href="/api/auth/google">
            <LogIn size={17} />
            Tiếp tục với Google
          </a>
        ) : (
          <div className="note">
            <ShieldCheck />
            Đăng nhập Google chưa khả dụng. Bạn vẫn có thể học và lưu từ trên
            trình duyệt này.
          </div>
        )}
        <small>
          HidroYa dùng mã tài khoản và tên từ Google để tạo hồ sơ.{" "}
          <a href="/quyen-rieng-tu" className="link">
            Quyền riêng tư
          </a>
        </small>
      </>
    );
  const user = account.user;
  return (
    <form
      className="profile"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          const data = {
            ...Object.fromEntries(new FormData(e.currentTarget)),
            avatar: avatar ?? user.avatar,
          };
          const res = await fetch("/api/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (!res.ok) throw Error();
          update(await res.json());
          setStatus("Đã lưu hồ sơ.");
        } catch {
          setStatus("Chưa lưu được. Kiểm tra thông tin và phiên đăng nhập.");
        } finally {
          setBusy(false);
        }
      }}
    >
      {(avatar ?? user.avatar) && (
        <img
          src={avatar ?? user.avatar}
          className="avatar"
          alt="Ảnh đại diện"
        />
      )}
      <label>
        Ảnh đại diện
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setBusy(true);
            try {
              setAvatar(await shrink(f));
              setStatus("");
            } catch {
              setStatus("Chọn ảnh JPG, PNG hoặc WebP dưới 5 MB.");
            } finally {
              setBusy(false);
            }
          }}
        />
      </label>
      <button className="link" type="button" onClick={() => setAvatar("")}>
        Gỡ ảnh
      </button>
      {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
        <label key={k}>
          {fields[k]} {k === "citizen" ? "(tùy chọn)" : ""}
          <input
            name={k}
            type={
              k === "birthday"
                ? "date"
                : k === "phone"
                  ? "tel"
                  : k === "citizen"
                    ? "password"
                    : "text"
            }
            max={
              k === "birthday"
                ? new Date().toISOString().slice(0, 10)
                : undefined
            }
            autoComplete="off"
            pattern={k === "citizen" ? "[0-9]{12}" : undefined}
            title={k === "citizen" ? "12 chữ số" : undefined}
            defaultValue={user[k]}
            maxLength={k === "address" ? 350 : k === "citizen" ? 12 : 100}
          />
        </label>
      ))}
      <small>
        Bạn có thể bỏ trống các mục riêng tư. Xóa nội dung rồi lưu để gỡ thông
        tin.
      </small>
      <p role="status">{status}</p>
      <div className="row">
        <button className="primary" disabled={busy}>
          Lưu hồ sơ
        </button>
        <button
          className="link"
          type="button"
          onClick={async () => {
            const r = await fetch("/api/profile", { method: "DELETE" });
            if (r.ok) location.reload();
            else setStatus("Chưa đăng xuất được.");
          }}
        >
          <LogOut size={16} />
          Đăng xuất
        </button>
      </div>
    </form>
  );
}
