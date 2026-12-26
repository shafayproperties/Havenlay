// lib/hostStatus.js
// One place that decides what a verification result means.
// The page and (later) the webhook route both import from here.

export const STATUSES = [
  "not_started",
  "in_progress",
  "pending", // provider (NIN/BVN service) was down, retrying in the background
  "needs_review", // borderline face match, a human decides
  "verified",
  "failed",
];

// Face-match confidence from the provider. Dojah treats anything below 80 as a
// non-match. We are stricter on hosts because a fake host is the bigger risk.
export const CONFIDENCE = {
  AUTO_VERIFY: 90, // at or above: verified automatically
  MANUAL_REVIEW: 80, // from 80 up to 90: send to the Shafay team
};

export const MAX_ATTEMPTS = 3; // after this, route to manual review via WhatsApp

/**
 * Turn a provider result into one of our statuses.
 * @param {{ providerStatus: "success"|"failed"|"pending", confidence?: number, livenessPassed?: boolean, attempts?: number }} r
 */
export function decideStatus({ providerStatus, confidence = 0, livenessPassed = true, attempts = 0 }) {
  if (providerStatus === "pending") return "pending";
  if (providerStatus !== "success") return attempts >= MAX_ATTEMPTS ? "needs_review" : "failed";
  if (!livenessPassed) return attempts >= MAX_ATTEMPTS ? "needs_review" : "failed";
  if (confidence >= CONFIDENCE.AUTO_VERIFY) return "verified";
  if (confidence >= CONFIDENCE.MANUAL_REVIEW) return "needs_review";
  return attempts >= MAX_ATTEMPTS ? "needs_review" : "failed";
}

/** A host can submit a property only when both checks are verified. */
export function canListProperty(verifications) {
  const by = Object.fromEntries(verifications.map((v) => [v.kind, v.status]));
  return by.identity === "verified" && by.address === "verified";
}