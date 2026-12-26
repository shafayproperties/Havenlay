import { createHost, findHost } from "@/lib/hostStore";
import { passwordIsCorrect } from "@/lib/supabaseAdmin";
import { fail, signedInResponse } from "@/lib/session";

export async function POST(request) {
  try {
    const { fullName, phone, email, password } = await request.json();
    if (!fullName || !email || !phone) return fail("Name, phone and email are required.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Please enter a valid email address.");
    if (!password || password.length < 8) return fail("Use a password of at least 8 characters.");

    const existing = await findHost({ email });
    const host = existing || (await createHost({ fullName, phone, email, password })).host;

    if (!(await passwordIsCorrect(host.email, password))) {
      return fail("This email is already registered. Check your password.", 401);
    }
    return signedInResponse(host, { existing: Boolean(existing) });
  } catch (error) {
    console.error("HOST REGISTER ERROR:", error);
    return fail("Could not save your details.", 500);
  }
}
