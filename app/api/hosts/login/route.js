import { NextResponse } from "next/server";
import { findHost } from "@/lib/hostStore";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request) {
  try {
    const { identifier, password } = await request.json();
    if (!identifier) {
      return NextResponse.json(
        { success: false, error: "Enter your vendor ID or email." },
        { status: 400 }
      );
    }

    const isEmail = identifier.includes("@");
    const host = isEmail
      ? await findHost({ email: identifier })
      : await findHost({ vendorCode: identifier });

    if (!host) {
      return NextResponse.json(
        { success: false, error: "No account found with those details." },
        { status: 404 }
      );
    }

    if (password) {
      const { error } = await supabaseAdmin.auth.signInWithPassword({
        email: host.email,
        password,
      });
      if (error) {
        return NextResponse.json(
          { success: false, error: "Incorrect password." },
          { status: 401 }
        );
      }
    }

    return NextResponse.json({ success: true, host });
  } catch (error) {
    console.error("HOST LOGIN ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Could not log in right now." },
      { status: 500 }
    );
  }
}