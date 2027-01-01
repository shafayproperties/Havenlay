import { NextResponse } from "next/server";
import { findHost } from "@/lib/hostStore";
import { sendHostEmail } from "@/lib/mail";
import { fail, getHostId } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const FIELDS = [
  "name",
  "type",
  "area",
  "address",
  "bedrooms",
  "bathrooms",
  "guests",
  "rate",
  "description",
];

async function currentHost(request) {
  const id = getHostId(request);
  return id ? findHost({ id }) : null;
}

function hasPortalAccess(host) {
  return Boolean(host?.emailVerified && host?.identityStatus === "verified");
}

export async function GET(request) {
  const host = await currentHost(request);

  if (!host) return fail("Please log in.", 401);

  if (!hasPortalAccess(host)) {
    return fail(
      "Your email and identity verification must be completed before accessing the vendor portal.",
      403
    );
  }

  const { data, error } = await supabaseAdmin
    .from("listings")
    .select("*")
    .eq("vendor_id", host.id)
    .order("createdAt", { ascending: false });

  if (error) return fail("Could not load your listings.", 500);

  return NextResponse.json({
    host: {
      fullName: host.fullName,
      vendorCode: host.vendorCode,
      onboarded: true,
    },
    listings: data,
  });
}

export async function POST(request) {
  const host = await currentHost(request);

  if (!host) return fail("Please log in.", 401);

  if (!hasPortalAccess(host)) {
    return fail("Complete your email and identity verification first.", 403);
  }

  const body = await request.json();

  const property = Object.fromEntries(
    FIELDS.map((key) => [key, String(body[key] || "").trim()])
  );

  property.photos = Array.isArray(body.photos)
    ? body.photos.map(String).slice(0, 40)
    : [];

  if (
    FIELDS.some((key) => !property[key]) ||
    property.photos.length < 10 ||
    !body.ownership
  ) {
    return fail("Fill every field, add at least 10 photos and confirm ownership.");
  }

  const row = {
    property,
    reviewStatus: "pending",
    reviewNote: null,
  };

  const query = body.id
    ? supabaseAdmin
        .from("listings")
        .update(row)
        .eq("id", body.id)
        .eq("vendor_id", host.id)
        .eq("reviewStatus", "rejected")
    : supabaseAdmin
        .from("listings")
        .insert({ ...row, vendor_id: host.id });

  const { error } = await query.select().single();

  if (error) return fail("Could not save the listing.", 500);

  await sendHostEmail(
    host,
    "Your listing is under review",
    `We have received your request to list ${property.name}. It will go live once approved.`
  );

  return NextResponse.json({ success: true });
}
