import { checkEmailCode, clearEmailCode, findHost, updateHost } from "@/lib/hostStore";
import { fail } from "@/lib/session";
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { email, code } = await request.json();
    if (!email || !code) return fail("Email and code are required.");

    const cleanEmail = String(email).trim().toLowerCase();
    const result = await checkEmailCode(cleanEmail, code);
    if (!result.ok) return fail(result.error);

    await clearEmailCode(cleanEmail);
    // Only the host who owns this email is marked as verified
    const host = await findHost({ email: cleanEmail });
    if (host) await updateHost(host.id, { emailVerified: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("VERIFY EMAIL ERROR:", error);
    return fail("Could not verify the code right now.", 500);
  }
}
