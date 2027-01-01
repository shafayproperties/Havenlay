import { NextResponse } from "next/server";

export async function POST() {
  const response = NextResponse.json({ success: true });

  response.cookies.set("host_session", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    ...(process.env.NODE_ENV === "production"
      ? { domain: ".shafayproperties.com" }
      : {}),
  });

  return response;
}
