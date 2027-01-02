
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { findHost } from "@/lib/hostStore";
import { sendHostEmail } from "@/lib/mail";
import { fail, getHostId } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

const BUCKET = "propertyMedia";
const SIGNED_URL_SECONDS = 60 * 60;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PHOTOS = 40;
const MIN_PHOTOS = 10;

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

const MIME_EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function currentHost(request) {
  const id = getHostId(request);
  return id ? findHost({ id }) : null;
}

function hasPortalAccess(host) {
  return Boolean(host?.emailVerified && host?.identityStatus === "verified");
}

async function signPhotos(property) {
  const paths = Array.isArray(property?.photos) ? property.photos : [];

  const photos = await Promise.all(
    paths.map(async (path) => {
      const { data, error } = await supabaseAdmin.storage
        .from(BUCKET)
        .createSignedUrl(path, SIGNED_URL_SECONDS);

      if (error) throw error;
      return data.signedUrl;
    })
  );

  return { ...property, photos };
}

async function removeUploadedFiles(paths) {
  if (!paths.length) return;

  const { error } = await supabaseAdmin.storage
    .from(BUCKET)
    .remove(paths);

  if (error) console.error("PROPERTY PHOTO CLEANUP ERROR:", error);
}

export async function GET(request) {
  try {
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
      .order("createdat", { ascending: false });

    if (error) throw error;

    const listings = await Promise.all(
      (data || []).map(async (listing) => ({
        ...listing,
        reviewStatus: listing.reviewstatus,
        reviewNote: listing.reviewnote,
        property: await signPhotos(listing.property || {}),
      }))
    );

    return NextResponse.json({
      host: {
        fullName: host.fullName,
        vendorCode: host.vendorCode,
        onboarded: true,
      },
      listings,
    });
  } catch (error) {
    console.error("HOST LISTINGS GET ERROR:", error);
    return fail("Could not load your listings.", 500);
  }
}

export async function POST(request) {
  let uploadedPaths = [];

  try {
    const host = await currentHost(request);

    if (!host) return fail("Please log in.", 401);

    if (!hasPortalAccess(host)) {
      return fail("Complete your email and identity verification first.", 403);
    }

    const form = await request.formData();

    const property = Object.fromEntries(
      FIELDS.map((key) => [
        key,
        String(form.get(key) || "").trim(),
      ])
    );

    const ownership = form.get("ownership") === "on";
    const listingId = String(form.get("id") || "").trim();

    const photos = form
      .getAll("photos")
      .filter((file) => file && typeof file.arrayBuffer === "function" && file.name);

    if (FIELDS.some((key) => !property[key])) {
      return fail("Please complete every property information field.");
    }

    if (!ownership) {
      return fail("Please confirm that you have the right to list this property.");
    }

    if (photos.length < MIN_PHOTOS || photos.length > MAX_PHOTOS) {
      return fail(`Please select between ${MIN_PHOTOS} and ${MAX_PHOTOS} photographs.`);
    }

    for (const file of photos) {
      if (!MIME_EXTENSIONS[file.type]) {
        return fail("Only JPEG, PNG and WebP photographs are accepted.");
      }

      if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
        return fail("Each photograph must be smaller than 10 MB.");
      }
    }

    let targetId = listingId;

    if (listingId) {
      const { data: existing, error } = await supabaseAdmin
        .from("listings")
        .select("id,reviewstatus")
        .eq("id", listingId)
        .eq("vendor_id", host.id)
        .maybeSingle();

      if (error) throw error;

      if (!existing) {
        return fail("This listing could not be found.", 404);
      }

      if (existing.reviewstatus !== "rejected") {
        return fail("Only rejected listings can be edited and resubmitted.", 403);
      }
    } else {
      targetId = randomUUID();
    }

    const photoPaths = [];

    for (const file of photos) {
      const extension = MIME_EXTENSIONS[file.type];
      const path = `${host.id}/${targetId}/${randomUUID()}.${extension}`;

      const { error } = await supabaseAdmin.storage
        .from(BUCKET)
        .upload(path, file, {
          contentType: file.type,
          upsert: false,
        });

      if (error) throw error;

      photoPaths.push(path);
      uploadedPaths.push(path);
    }

    property.photos = photoPaths;

    const row = {
      property,
      reviewstatus: "pending",
      reviewnote: null,
    };

    let saved;

    if (listingId) {
      const { data, error } = await supabaseAdmin
        .from("listings")
        .update(row)
        .eq("id", listingId)
        .eq("vendor_id", host.id)
        .eq("reviewstatus", "rejected")
        .select("id")
        .maybeSingle();

      if (error) throw error;
      if (!data) {
        await removeUploadedFiles(uploadedPaths);
        uploadedPaths = [];
        return fail("This listing is no longer available for resubmission.", 409);
      }

      saved = data;
    } else {
      const { data, error } = await supabaseAdmin
        .from("listings")
        .insert({
          id: targetId,
          vendor_id: host.id,
          ...row,
        })
        .select("id")
        .single();

      if (error) throw error;
      saved = data;
    }

    try {
      await sendHostEmail(
        host,
        "Your listing is under review",
        `We have received your request to list ${property.name}. It will go live once approved.`
      );
    } catch (mailError) {
      console.error("LISTING EMAIL ERROR:", mailError);
    }

    return NextResponse.json({
      success: true,
      id: saved.id,
    });
  } catch (error) {
    console.error("HOST LISTINGS POST ERROR:", error);

    await removeUploadedFiles(uploadedPaths);

    return fail("Could not save the listing. Please try again.", 500);
  }
}
