import { NextResponse } from "next/server";
import { Resend } from "resend";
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

    const code = String(Math.floor(100000 + Math.random() * 900000));
    await saveEmailCode(cleanEmail, code);

    const resend = new Resend(process.env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: "Shafay Properties <hello@shafayproperties.com>",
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