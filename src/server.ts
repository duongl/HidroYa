import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { Pool } from "pg";
import type { User } from "./app/profile";

export const origin = process.env.APP_ORIGIN?.replace(/\/$/, "");
export const redirect = origin + "/api/auth/google/callback";
export const secure = origin?.startsWith("https://") ?? false;
export const options = {
  secure,
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
};
export const configured = !!(
  origin &&
  (secure || origin === "http://localhost:3000") &&
  process.env.GOOGLE_CLIENT_ID &&
  process.env.GOOGLE_CLIENT_SECRET &&
  process.env.DATABASE_URL &&
  process.env.SESSION_SECRET !== process.env.PROFILE_KEY &&
  [process.env.SESSION_SECRET, process.env.PROFILE_KEY].every((k) =>
    /^[0-9a-f]{64}$/i.test(k || ""),
  )
);
const signing = () => Buffer.from(process.env.SESSION_SECRET!, "hex");
const encryption = () => Buffer.from(process.env.PROFILE_KEY!, "hex");
// Chỉ nhận ảnh từ thông tin Google đã xác minh. Không nhận URL do trình duyệt gửi.
export function googleAvatar(value: unknown) {
  if (typeof value !== "string" || value.length > 1024) return;
  try {
    const url = new URL(value);
    if (
      url.protocol === "https:" &&
      /^lh[0-9]+\.googleusercontent\.com$/.test(url.hostname) &&
      !url.username &&
      !url.password &&
      !url.port
    )
      return url.href;
  } catch {
    return;
  }
}
export const issue = (owner: string, picture?: unknown) =>
  new SignJWT({ picture: googleAvatar(picture) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(owner)
    .setIssuer("hidroya")
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(signing());
async function session(token?: string) {
  if (!token || !configured) return;
  try {
    return (
      await jwtVerify(token, signing(), {
        issuer: "hidroya",
        algorithms: ["HS256"],
      })
    ).payload;
  } catch {
    return;
  }
}
export async function identify(token?: string) {
  return (await session(token))?.sub;
}
export const ownerId = (sub: string) =>
  createHash("sha256")
    .update("google:" + sub)
    .digest("hex");
let db: Pool;
export function pool() {
  if (!db) {
    const url = new URL(process.env.DATABASE_URL!);
    for (const key of ["sslmode", "ssl", "sslrootcert", "sslkey", "sslcert"])
      url.searchParams.delete(key);
    db = new Pool({
      connectionString: url.toString(),
      max: 3,
      connectionTimeoutMillis: 7000,
      ssl: {
        rejectUnauthorized: true,
        ca: process.env.DATABASE_CA?.replaceAll("\\n", "\n"),
      },
    });
  }
  return db;
}
export async function put(owner: string, user: User, initial = false) {
  const iv = randomBytes(12),
    cipher = createCipheriv("aes-256-gcm", encryption(), iv);
  cipher.setAAD(Buffer.from(owner));
  const data = Buffer.concat([
    cipher.update(JSON.stringify(user), "utf8"),
    cipher.final(),
  ]);
  const blob = Buffer.concat([iv, cipher.getAuthTag(), data]).toString(
    "base64",
  );
  await pool().query(
    "insert into hidroya.profiles(owner_hash,encrypted_profile) values ($1,$2) on conflict(owner_hash) " +
      (initial
        ? "do nothing"
        : "do update set encrypted_profile=excluded.encrypted_profile,updated_at=now()"),
    [owner, blob],
  );
}
export async function get(owner: string): Promise<User> {
  const result = await pool().query(
    "select encrypted_profile from hidroya.profiles where owner_hash=$1",
    [owner],
  );
  return decodeProfile(owner, result.rows[0].encrypted_profile);
}
export function decodeProfile(owner: string, encrypted: string): User {
  const buf = Buffer.from(encrypted, "base64");
  const dec = createDecipheriv(
    "aes-256-gcm",
    encryption(),
    buf.subarray(0, 12),
  );
  dec.setAAD(Buffer.from(owner));
  dec.setAuthTag(buf.subarray(12, 28));
  return JSON.parse(
    Buffer.concat([dec.update(buf.subarray(28)), dec.final()]).toString("utf8"),
  );
}

// Vai trò chỉ được cấp trong cơ sở dữ liệu. Kiểm tra lại cả các phiên đã phát hành.
export async function access(token?: string) {
  const claims = await session(token);
  const id = claims?.sub;
  if (!id) return;
  const { rows } = await pool().query(
    "select a.role,a.locked from hidroya.profiles p left join hidroya.account_access a using(owner_hash) where p.owner_hash=$1",
    [id],
  );
  if (!rows.length || rows[0].locked) return;
  return {
    id,
    admin: rows[0].role === "admin",
    googleAvatar: googleAvatar(claims.picture),
  };
}
