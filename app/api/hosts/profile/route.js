import { findHost, updateHost } from "@/lib/hostStore";
import { fail, getHostId, hostResponse } from "@/lib/session";

const ALLOWED = ["step", "addressLine", "addressArea", "addressCity", "addressStatus"];

export async function POST(request) {
  try {
    const hostId = getHostId(request);
    if (!hostId) return fail("Please log in again.", 401);

    const { updates = {} } = await request.json();
    const safe = Object.fromEntries(Object.entries(updates).filter(([k]) => ALLOWED.includes(k)));
    if (safe.addressStatus !== "pending") delete safe.addressStatus;

    const host = await findHost({ id: hostId });
    if (!host) return fail("Host account not found.", 404);
    return hostResponse(await updateHost(hostId, safe));
  } catch (error) {
    console.error("HOST PROFILE ERROR:", error);
    return fail("Could not save your progress.", 500);
  }
}
