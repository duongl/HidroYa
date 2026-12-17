import { NextRequest, NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import {
  configured,
  options,
  redirect,
  origin,
  ownerId,
  put,
  issue,
} from "@/server";
const google = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
export async function GET(req: NextRequest) {
  if (!configured) return new Response(null, { status: 503 });
  const params = req.nextUrl.searchParams,
    verifier = req.cookies.get("hy_verifier")?.value,
    state = req.cookies.get("hy_state")?.value,
    code = params.get("code");
  let session = "";
  try {
    if (!code || !verifier || !state || state !== params.get("state"))
      throw Error();
    const client_id = process.env.GOOGLE_CLIENT_ID!;
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        client_id,
        code,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirect,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
      cache: "no-store",
    });
    if (!response.ok) throw Error();
    const { payload } = await jwtVerify(
      (await response.json()).id_token,
      google,
      {
        issuer: ["accounts.google.com", "https://accounts.google.com"],
        audience: client_id,
        algorithms: ["RS256"],
      },
    );
    if (!payload.sub) throw Error();
    const owner = ownerId(payload.sub);
    await put(
      owner,
      {
        name: String(payload.name ?? "").slice(0, 100),
        birthday: "",
        phone: "",
        citizen: "",
        address: "",
        avatar: "",
      },
      true,
    );
    session = await issue(owner, payload.picture);
  } catch {
    session = "";
  }
  const res = NextResponse.redirect(
    origin + (session ? "/ca-nhan" : "/?login=error"),
  );
  for (const k of ["hy_state", "hy_verifier"])
    res.cookies.set(k, "", { ...options, path: "/api/auth/google", maxAge: 0 });
  if (session)
    res.cookies.set("hy_session", session, { ...options, maxAge: 604800 });
  return res;
}
