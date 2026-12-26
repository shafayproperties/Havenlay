import { NextResponse } from "next/server";
import { createHost, findHost, updateHost } from "@/lib/hostStore";

export async function POST(request) {
  try {
    const { fullName, phone, email, password } = await request.json();

    if (!fullName || !email || !phone) {
      return NextResponse.json(
        { success: false, error: "Name, phone and email are required." },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const existing = await findHost({ email });
    if (existing) {
      const updated = await updateHost(existing.id, {
        fullName: fullName.trim() || existing.fullName,
        phone: phone.trim() || existing.phone,
      });
      return NextResponse.json({ success: true, existing: true, host: updated });
    }

    const { host } = await createHost({ fullName, phone, email, password });
    return NextResponse.json({ success: true, existing: false, host });
  } catch (error) {
    console.error("HOST REGISTER ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Could not save your details." },
      { status: 500 }
    );
  }
}