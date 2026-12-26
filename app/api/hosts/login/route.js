import { findHost } from "@/lib/hostStore";
import { passwordIsCorrect } from "@/lib/supabaseAdmin";
import { fail, signedInResponse } from "@/lib/session";

export async function POST(request) {
  try {
    const { identifier, password } = await request.json();
    if (!identifier || !password) return fail("Enter your vendor ID or email, and your password.");

    const host = await findHost(
      identifier.includes("@") ? { email: identifier } : { vendorCode: identifier }
    );
    if (!host || !(await passwordIsCorrect(host.email, password))) {
      return fail("Those details do not match an account.", 401);
    }
    return signedInResponse(host);
  } catch (error) {
    console.error("HOST LOGIN ERROR:", error);
    return fail("Could not log in right now.", 500);
  }
}
