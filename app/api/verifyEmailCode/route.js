import { NextResponse } from "next/server";
import { checkEmailCode, clearEmailCode, findHost, updateHost } from "@/lib/hostStore";

export async function POST(request) {
  try {
    const { email, code, hostId } = await request.json();
    if (!email || !code) {
      return NextResponse.json(
        { success: false, error: "Email and code are required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const result = await checkEmailCode(cleanEmail, code);
    if (!result.ok) {
      return NextResponse.json({ success: false, error: result.error }, { status: 400 });
    }

    await clearEmailCode(cleanEmail);
    const host = hostId ? await findHost({ id: hostId }) : await findHost({ email: cleanEmail });
    if (host) await updateHost(host.id, { emailVerified: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("VERIFY EMAIL ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Could not verify the code right now." },
      { status: 500 }
    );
  }
}