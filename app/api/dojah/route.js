import { NextResponse } from "next/server";
import { findHost, updateHost } from "@/lib/hostStore";
import { fail, getHostId, matches, sign } from "@/lib/session";

const BASE = process.env.DOJAH_BASE_URL || "https://sandbox.dojah.io";
const ready = () => process.env.DOJAH_SECRET_KEY && process.env.DOJAH_APP_ID;
const notReady = () => fail("Verification is not set up yet.", 503);

const headers = () => ({
  Authorization: process.env.DOJAH_SECRET_KEY,
  AppId: process.env.DOJAH_APP_ID,
  "Content-Type": "application/json",
});

function namesMatch(result, fullName) {
  const bvn = result.data?.government_data?.data?.bvn;
  const record = bvn?.entity || bvn || {};
  const words = String(fullName).toLowerCase().split(/\s+/);
  return [record.first_name, record.last_name].every(
    (name) => name && words.includes(String(name).toLowerCase())
  );
}

export async function POST(request) {
  try {
    if (!ready()) return notReady();
    const hostId = getHostId(request);
    if (!hostId) return fail("Please log in again.", 401);

    const { bvn } = await request.json();
    if (!/^\d{11}$/.test(bvn || "")) return fail("Enter your 11 digit BVN.");

    // Each check costs money, so only confirmed, unverified hosts can start one
    const host = await findHost({ id: hostId });
    if (!host?.emailVerified) return fail("Confirm your email first.", 403);
    if (host.identityStatus === "verified") return fail("You are already verified.", 409);

    const res = await fetch(`${BASE}/api/v1/kyc/verification/initiate`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ type: "bvn_with_selfie", gov_data: { bvn } }),
    });
    const body = await res.json().catch(() => ({}));
    const { ucode, reference_id: referenceId } = body.entity || {};
    if (!res.ok || !ucode) return fail("Could not start verification.", 502);

    const token = sign(`kyc:${hostId}:${referenceId}`);
    return NextResponse.json({ ucode, referenceId, token });
  } catch (error) {
    console.error("DOJAH START ERROR:", error);
    return fail("Could not start verification.", 500);
  }
}

export async function GET(request) {
  try {
    if (!ready()) return notReady();
    const hostId = getHostId(request);
    const referenceId = request.nextUrl.searchParams.get("referenceId") || "";
    const token = request.nextUrl.searchParams.get("token");
    if (!hostId || !matches(token, `kyc:${hostId}:${referenceId}`)) {
      return fail("Invalid verification session.", 403);
    }

    const res = await fetch(
      `${BASE}/api/v1/kyc/verification?reference_id=${encodeURIComponent(referenceId)}`,
      { headers: headers(), cache: "no-store" }
    );
    const body = await res.json().catch(() => ({}));
    if (!res.ok) return fail("Could not fetch the result.", 502);

    const result = body.entity || body;
    const state = result.verification_status;
    let status = "pending";

    if (state === "Completed") {
      const passed =
        result.status === true &&
        result.data?.selfie?.status === true &&
        result.data?.government_data?.status === true;
      if (!passed) status = "failed";
      else {
        const host = await findHost({ id: hostId });
        status = namesMatch(result, host?.fullName) ? "verified" : "needs_review";
      }
    } else if (state === "Failed" || state === "Abandoned") {
      status = "failed";
    }

    if (status !== "pending") {
      await updateHost(hostId, { idType: "bvn", identityStatus: status });
    }
    return NextResponse.json({ status });
  } catch (error) {
    console.error("DOJAH CHECK ERROR:", error);
    return fail("Could not check your result.", 500);
  }
}
