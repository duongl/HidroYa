import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Pool } from "pg";
// Dữ liệu thử và cơ sở dữ liệu giả chỉ tồn tại trong tiến trình này.
process.env.SESSION_SECRET = randomBytes(32).toString("hex");
process.env.PROFILE_KEY = randomBytes(32).toString("hex");
process.env.APP_ORIGIN = "http://localhost:3000";
process.env.GOOGLE_CLIENT_ID = "test";
process.env.GOOGLE_CLIENT_SECRET = "test";
process.env.DATABASE_URL = "postgresql://localhost/test";
let blob;
const original = Pool.prototype.query;
Pool.prototype.query = async function (query, args) {
  if (query.startsWith("insert")) {
    blob = args[1];
    return { rows: [] };
  }
  return { rows: [{ encrypted_profile: blob }] };
};
try {
  const { configured, put, get, issue, identify, ownerId, access } =
    await import("../src/server.ts");
  assert(configured);
  const id = ownerId("test-1"),
    token = await issue(id);
  assert.equal(await identify(token), id);
  assert.equal(await identify(token + "bad"), undefined);
  const picture = "https://lh3.googleusercontent.com/a/example";
  assert.equal((await access(token)).googleAvatar, undefined);
  assert.equal((await access(await issue(id, picture))).googleAvatar, picture);
  for (const invalid of [
    "http://lh3.googleusercontent.com/a",
    picture.replace(".com/", ".com.example/"),
    "data:image/png;base64,AA==",
    null,
  ]) {
    assert.equal(
      (await access(await issue(id, invalid))).googleAvatar,
      undefined,
    );
  }
  const profile = {
    name: "Example",
    avatar: "",
    birthday: "",
    citizen: "000000000000",
    phone: "",
    address: "",
  };
  await put(id, profile);
  assert.deepEqual(await get(id), profile);
  assert(!Buffer.from(blob, "base64").toString().includes(profile.citizen));
  const first = blob;
  await put(id, profile);
  assert.notEqual(blob, first);
  await assert.rejects(() => get(ownerId("test-2")));
  const corrupted = Buffer.from(blob, "base64");
  corrupted[30] ^= 1;
  blob = corrupted.toString("base64");
  await assert.rejects(() => get(id));
  console.log(
    "Session, per-user authenticated encryption, nonce rotation and tamper checks OK",
  );
} finally {
  Pool.prototype.query = original;
}
