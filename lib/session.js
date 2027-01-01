import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

const NAME = "host_session";
const WEEK = 60 * 60 * 24 * 7;

export function sign(value) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing.");
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function matches(given, value) {
  const a = Buffer.from(given || "");
  const b = Buffer.from(sign(value));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function getHostId(request) {
  const [id, expires, signature] = (request.cookies.get(NAME)?.value || "").split(".");
  if (!id || !(Number(expires) > Date.now())) return null;
  return matches(signature, `session:${id}:${expires}`) ? id : null;
}

// Never send the stored BVN to the browser
const publicHost = ({ idNumber, ...host }) => host;

export function hostResponse(host, extra = {}) {
  return NextResponse.json({ success: true, ...extra, host: publicHost(host) });
}

export function signedInResponse(host, extra) {
  const res = hostResponse(host, extra);
  const expires = Date.now() + WEEK * 1000;

  res.cookies.set(NAME, `${host.id}.${expires}.${sign(`session:${host.id}:${expires}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: WEEK,
    ...(process.env.NODE_ENV === "production"
      ? { domain: ".shafayproperties.com" }
      : {}),
  });

  return res;
}

export const fail = (error, status = 400) =>
  NextResponse.json({ success: false, error }, { status });
