import { useState } from "react";
import { ShieldCheck } from "lucide-react";
const fields = {
  name: "Họ và tên",
  birthday: "Ngày sinh",
  phone: "Số điện thoại",
  citizen: "Căn cước công dân",
  address: "Địa chỉ nhà",
};
export type User = Record<keyof typeof fields | "avatar", string> & {
  hideGoogleAvatar?: boolean;
};
export type Account = {
  configured: boolean;
  admin?: boolean;
  googleAvatar?: string;
  user?: User;
};

function avatarUrl(account: Account) {
  const user = account.user;
  return (
    user?.avatar || (!user?.hideGoogleAvatar ? account.googleAvatar : undefined)
  );
}

export function Avatar({ account }: { account: Account }) {
  const src = avatarUrl(account);
  const [failed, setFailed] = useState("");
  const initial = Array.from(
    account.user?.name.trim() || "H",
  )[0].toLocaleUpperCase("vi");
  return src && src !== failed ? (
    <img
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
    />
  ) : (
    <>{initial}</>
  );
}

export function MemberButton({
  account,
  open,
}: {
  account: Account;
  open: () => void;
}) {
  const name = account.user?.name.trim() || "Học viên";
  const parts = name.split(/\s+/);
  return (
    <button
      type="button"
      className="member"
      onClick={open}
      aria-label={"Trang cá nhân của " + name}
      title={name}
    >
      <span className="member-photo" aria-hidden="true">
        <Avatar account={account} />
      </span>
      <span className="member-name">
        {parts.length > 2 && (
          <span className="name-prefix">{parts.slice(0, -2).join(" ")} </span>
        )}
        {parts.length > 1 && (
          <span className="name-middle">{parts.at(-2)} </span>
        )}
        {parts.at(-1)}
      </span>
    </button>
  );
}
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
            <svg
              className="google-g"
              viewBox="0 0 24 24"
              width="28"
              height="28"
              aria-hidden="true"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.58c2.1-1.94 3.26-4.8 3.26-8.09Z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.3-2.66l-3.58-2.76c-.98.66-2.24 1.05-3.72 1.05-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.1a6.61 6.61 0 0 1 0-4.2V7.06H2.15a11 11 0 0 0 0 9.88Z"
              />
              <path
                fill="#EA4335"
                d="M12 5.37c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.58 10.58 0 0 0 12 1a11 11 0 0 0-9.85 6.06L5.84 9.9A6.52 6.52 0 0 1 12 5.37Z"
              />
            </svg>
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
  const preview = avatar ?? avatarUrl(account);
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
            hideGoogleAvatar:
              avatar === undefined ? user.hideGoogleAvatar : avatar === "",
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
      {preview && (
        <img
          src={preview}
          referrerPolicy="no-referrer"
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
      </div>
    </form>
  );
}
