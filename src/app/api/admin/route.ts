import { NextRequest, NextResponse } from "next/server";
import { access, origin, pool, decodeProfile } from "@/server";
const reply = (body: unknown, status = 200) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const viewer = (r: NextRequest) => access(r.cookies.get("hy_session")?.value);
export async function GET(req: NextRequest) {
  try {
    const actor = await viewer(req);
    if (!actor?.admin) return reply({}, 403);
    const page = Number(req.nextUrl.searchParams.get("page") || 0);
    if (!Number.isSafeInteger(page) || page < 0 || page > 100000)
      return reply({}, 400);
    const { rows } = await pool().query(
      `select p.owner_hash,p.encrypted_profile,p.created_at,a.role,a.locked,
 (select json_agg(json_build_object('lesson',lesson,'pos',state::json->'pos','date',updated_at,'done',state::json->'done') order by updated_at desc) from hidroya.checkpoints where owner_hash=p.owner_hash) as drafts,
 (select json_agg(json_build_object('lesson',course_id||'-'||skill_id,'count',completions,'date',completed_at) order by completed_at desc) from hidroya.progress where owner_hash=p.owner_hash) as finished
 from hidroya.profiles p left join hidroya.account_access a using(owner_hash) order by p.created_at desc,p.owner_hash limit 21 offset $1`,
      [page * 20],
    );
    return reply({
      more: rows.length > 20,
      accounts: rows.slice(0, 20).map((r) => ({
        id: r.owner_hash,
        name: decodeProfile(r.owner_hash, r.encrypted_profile).name,
        created: r.created_at,
        admin: r.role === "admin",
        locked: !!r.locked,
        drafts: r.drafts || [],
        finished: r.finished || [],
      })),
    });
  } catch {
    return reply({}, 503);
  }
}
export async function POST(req: NextRequest) {
  if (
    req.headers.get("origin") !== origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return reply({}, 403);
  try {
    const actor = await viewer(req);
    if (!actor?.admin) return reply({}, 403);
    const body = await req.json().catch(() => null);
    if (
      typeof body?.id !== "string" ||
      !/^[a-f0-9]{64}$/.test(body.id) ||
      body.id === actor.id ||
      typeof body.locked !== "boolean"
    )
      return reply({}, 400);
    const result = await pool().query(
      `insert into hidroya.account_access as a(owner_hash,locked) select owner_hash,$2 from hidroya.profiles where owner_hash=$1 on conflict(owner_hash) do update set locked=excluded.locked where a.role='student'`,
      [body.id, Number(body.locked)],
    );
    return reply({}, result.rowCount === 1 ? 200 : 403);
  } catch {
    return reply({}, 503);
  }
}
