import { NextResponse } from "next/server";
import { findHost, updateHost } from "@/lib/hostStore";

export async function POST(request) {
  try {
    const { id, updates } = await request.json();
    if (!id || !updates) {
      return NextResponse.json(
        { success: false, error: "Host ID and updates are required." },
        { status: 400 }
      );
    }

    const existing = await findHost({ id });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Host account not found." },
        { status: 404 }
      );
    }

    const updated = await updateHost(id, updates);
    return NextResponse.json({ success: true, host: updated });
  } catch (error) {
    console.error("HOST PROFILE ERROR:", error);
    return NextResponse.json(
      { success: false, error: "Could not save your progress." },
      { status: 500 }
    );
  }
}