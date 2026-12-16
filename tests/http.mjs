import assert from "node:assert/strict";
const base = process.argv[2] || "http://localhost:3000";
const request = (path, opts) =>
  fetch(base + path, { redirect: "manual", ...opts });
const html = await (await request("/")).text();
for (const text of [
  "Hidro",
  "Trang chủ",
  "Luyện tập kỹ năng",
  "Tra từ nhanh",
  "Từ vựng hôm nay",
])
  assert(html.includes(text), text);
for (const path of [
  "icon.svg",
  "ja.webp",
  "en.webp",
  "zh.webp",
  "vi.webp",
  "0.webp",
  "1.webp",
  "2.webp",
  "3.webp",
]) {
  const r = await request("/" + path);
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /^image\//);
}
const profile = await request("/api/profile");
assert.match(profile.headers.get("cache-control"), /no-store/);
const data = await profile.json();
assert.equal(data.user, undefined);
assert.equal(
  (
    await request("/api/profile", {
      method: "PUT",
      headers: {
        Origin: "https://invalid.example",
        "Content-Type": "application/json",
      },
      body: "{}",
    })
  ).status,
  403,
);
assert.equal(
  (
    await request("/api/profile", {
      headers: { Cookie: "hy_session=bad.token.signature" },
    }).then((r) => r.json())
  ).user,
  undefined,
);
if (!data.configured) {
  for (const path of ["/api/auth/google", "/api/auth/google/callback"])
    assert.equal((await request(path)).status, 503);
}
console.log("Homepage, image assets, private profile and auth guards OK");
