import { NextResponse } from "next/server";
import { randomInt } from "crypto";
import { Resend } from "resend";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { getVerificationEmailTemplate } from "@/utils/emailTemplate";
import { findHost, saveEmailCode } from "@/lib/hostStore";

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return NextResponse.json({ success: false, error: "Email is required." }, { status: 400 });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const host = await findHost({ email: cleanEmail });

    if (host && host.emailVerified) {
      return NextResponse.json({
        success: true,
        alreadyVerified: true,
        message: "This email is already verified.",
      });
    }

    // Allow one code per minute for each email (codes last 10 minutes)
    const { data: last } = await supabaseAdmin
      .from("email_codes")
      .select("expiresAt")
      .eq("email", cleanEmail)
      .maybeSingle();
    if (last && new Date(last.expiresAt).getTime() - Date.now() > 9 * 60 * 1000) {
      return NextResponse.json(
        { success: false, error: "Wait a minute before asking for another code." },
        { status: 429 }
      );
    }

    const code = String(randomInt(100000, 1000000));
    await saveEmailCode(cleanEmail, code);

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: "Havenlay <hello@shafayproperties.com>",
      to: [cleanEmail],
      subject: "Your verification code",
      html: getVerificationEmailTemplate(code, host?.vendorCode || ""),
    });

    if (error) {
      console.error("RESEND ERROR:", error);
      return NextResponse.json(
        { success: false, error: "Could not send the code right now. Try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("EMAIL ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Could not send the code right now." },
      { status: 500 }
    );
  }
}