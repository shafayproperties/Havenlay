import { findHost } from "@/lib/hostStore";
import { passwordIsCorrect } from "@/lib/supabaseAdmin";
import { fail, signedInResponse } from "@/lib/session";

export async function POST(request) {
  let stage = "request parsing";

  try {
    const contentType = request.headers.get("content-type") || "";
    const rawBody = await request.text();

    let payload;

    try {
      payload = JSON.parse(rawBody);
    } catch (error) {
      console.error("HOST LOGIN INVALID JSON", {
        contentType,
        bodyLength: rawBody.length,
        firstCharacter: rawBody.trimStart().charAt(0),
        error: error.message,
      });

      return fail("Invalid login request. Please refresh and try again.", 400);
    }

    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return fail("Invalid login request.", 400);
    }

    const { identifier, password, purpose } = payload;

    if (!identifier || !password) {
      return fail("Enter your vendor ID or email, and your password.");
    }

    stage = "vendor lookup";

    const host = await findHost(
      identifier.includes("@")
        ? { email: identifier }
        : { vendorCode: identifier }
    );

    if (!host) {
      return fail("Those details do not match an account.", 401);
    }

    stage = "password verification";

    const validPassword = await passwordIsCorrect(host.email, password);

    if (!validPassword) {
      return fail("Those details do not match an account.", 401);
    }

    if (purpose === "onboarding") {
      stage = "onboarding session creation";
      return signedInResponse(host, { onboardingOnly: true });
    }

    if (!host.emailVerified) {
      return fail("Please confirm your email before accessing the vendor portal.", 403);
    }

    if (host.identityStatus === "needs_review") {
      return fail(
        "Your identity verification is awaiting manual review. Portal access is not available yet.",
        403
      );
    }

    if (host.identityStatus !== "verified") {
      return fail(
        "Complete your identity verification before accessing the vendor portal.",
        403
      );
    }

    stage = "portal session creation";

    return signedInResponse(host, { portalAccess: true });
  } catch (error) {
    console.error("HOST LOGIN FAILURE", {
      stage,
      name: error?.name,
      message: error?.message,
      code: error?.code,
    });

    return fail("Could not log in right now.", 500);
  }
}
