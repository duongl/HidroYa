import { NextRequest, NextResponse } from "next/server";
import { configured, access, get, put, options, origin } from "@/server";
import type { User } from "../../profile";
const json = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const owner = (req: NextRequest) =>
  access(req.cookies.get("hy_session")?.value);
export async function GET(req: NextRequest) {
  try {
    const actor = await owner(req);
    return json({
      configured,
      admin: actor?.admin,
      googleAvatar: actor?.googleAvatar,
      user: actor ? await get(actor.id) : undefined,
    });
  } catch {
    return json({ configured, error: true }, 503);
  }
}
export async function DELETE(req: NextRequest) {
  if (req.headers.get("origin") !== origin) return json({}, 403);
  const res = json({});
  res.cookies.set("hy_session", "", { ...options, maxAge: 0 });
  return res;
}
export async function PUT(req: NextRequest) {
  if (
    req.headers.get("origin") !== origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return json({}, 403);
  const id = (await owner(req))?.id;
  if (!id) return json({}, 401);
  if (Number(req.headers.get("content-length")) > 240000) return json({}, 413);
  const body = await req.json().catch(() => null);
  if (!body) return json({}, 400);
  const user = {} as User;
  for (const k of [
    "name",
    "birthday",
    "phone",
    "citizen",
    "address",
    "avatar",
  ] as const) {
    const v = body[k];
    if (
      typeof v !== "string" ||
      v.length > (k === "avatar" ? 230000 : k === "address" ? 350 : 100)
    )
      return json({}, 400);
    user[k] = v.trim();
  }
  user.hideGoogleAvatar = body.hideGoogleAvatar === true;
  const { birthday, avatar, citizen, phone } = user;
  if (
    (citizen && !/^\d{12}$/.test(citizen)) ||
    (phone && !/^[0-9+ ().-]{6,24}$/.test(phone)) ||
    (birthday &&
      (!/^\d{4}-\d\d-\d\d$/.test(birthday) ||
        !Number.isFinite(Date.parse(birthday)) ||
        new Date(birthday).toISOString().slice(0, 10) !== birthday ||
        Date.parse(birthday) > Date.now())) ||
    (avatar && !/^data:image\/webp;base64,[A-Za-z0-9+/]+=*$/.test(avatar))
  )
    return json({}, 400);
  try {
    await put(id, user);
    return json({ configured, user });
  } catch {
    return json({}, 503);
  }
}
