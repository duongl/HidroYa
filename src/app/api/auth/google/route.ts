import { NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import { configured, options, redirect } from "@/server";
export function GET() {
  if (!configured) return new Response(null, { status: 503 });
  const state = randomBytes(32).toString("base64url"),
    verifier = randomBytes(48).toString("base64url");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirect,
    response_type: "code",
    scope: "openid profile",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url);
  for (const [name, value] of Object.entries({ state, verifier }))
    res.cookies.set("hy_" + name, value, {
      ...options,
      maxAge: 600,
      path: "/api/auth/google",
    });
  return res;
}
