import { findHost } from "@/lib/hostStore";
import { passwordIsCorrect } from "@/lib/supabaseAdmin";
import { fail, signedInResponse } from "@/lib/session";

export async function POST(request) {
  try {
    const { identifier, password, purpose } = await request.json();

    if (!identifier || !password) {
      return fail("Enter your vendor ID or email, and your password.");
    }

    const host = await findHost(
      identifier.includes("@")
        ? { email: identifier }
        : { vendorCode: identifier }
    );

    if (!host || !(await passwordIsCorrect(host.email, password))) {
      return fail("Those details do not match an account.", 401);
    }

    // Onboarding sessions allow vendors to resume email and identity checks.
    // Every protected vendor API must independently enforce verification.
    if (purpose === "onboarding") {
      return signedInResponse(host, { onboardingOnly: true });
    }

    if (!host.emailVerified) {
      return fail("Please confirm your email before accessing the vendor portal.", 403);
    }

    if (host.identityStatus === "needs_review") {
      return fail("Your identity verification is awaiting manual review. Portal access is not available yet.", 403);
    }

    if (host.identityStatus !== "verified") {
      return fail("Complete your identity verification before accessing the vendor portal.", 403);
    }

    return signedInResponse(host, { portalAccess: true });
  } catch (error) {
    console.error("HOST LOGIN ERROR:", error);
    return fail("Could not log in right now.", 500);
  }
}


