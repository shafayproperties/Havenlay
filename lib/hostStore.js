import crypto from "node:crypto";
import { supabaseAdmin } from "./supabaseAdmin";

export async function createHost({ fullName, phone, email, password }) {
  const cleanEmail = String(email).trim().toLowerCase();

  const { data: existing, error: lookupError } = await supabaseAdmin
    .from("vendors")
    .select("*")
    .eq("email", cleanEmail)
    .maybeSingle();

  if (lookupError) throw lookupError;
  if (existing) return { host: existing, existing: true };

  let authUser = null;

  const { data: created, error: authError } =
    await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password: password || crypto.randomBytes(16).toString("hex"),
      email_confirm: false,
    });

  if (authError) {
    if (
      authError.code !== "email_exists" &&
      !/already registered|already exists/i.test(authError.message || "")
    ) {
      throw authError;
    }

    const { data: list, error: listError } =
      await supabaseAdmin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });

    if (listError) throw listError;

    authUser = list.users.find(
      (user) => user.email?.toLowerCase() === cleanEmail
    );

    if (!authUser) {
      throw new Error("Existing authentication account could not be located.");
    }

    const { data: updated, error: updateError } =
      await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        password,
      });

    if (updateError) throw updateError;

    authUser = updated.user;
  } else {
    authUser = created.user;
  }

  if (!authUser?.id) {
    throw new Error("Supabase did not return a valid authentication user.");
  }

  const vendorCode =
    "SHF-" + crypto.randomBytes(3).toString("hex").toUpperCase();

  const { data: host, error: insertError } = await supabaseAdmin
    .from("vendors")
    .insert({
      id: authUser.id,
      vendorCode,
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      email: cleanEmail,
    })
    .select("*")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      const { data: again, error: retryError } = await supabaseAdmin
        .from("vendors")
        .select("*")
        .eq("email", cleanEmail)
        .maybeSingle();

      if (retryError) throw retryError;
      if (again) return { host: again, existing: true };
    }

    throw insertError;
  }

  return { host, existing: false };
}

export async function findHost({ email, vendorCode, id }) {
  let query = supabaseAdmin.from("vendors").select("*");

  if (id) {
    query = query.eq("id", id);
  } else if (vendorCode) {
    query = query.eq("vendorCode", String(vendorCode).trim().toUpperCase());
  } else if (email) {
    query = query.eq("email", String(email).trim().toLowerCase());
  } else {
    return null;
  }

  const { data, error } = await query.maybeSingle();

  if (error) throw error;

  return data || null;
}

export async function updateHost(id, updates) {
  const { data, error } = await supabaseAdmin
    .from("vendors")
    .update({
      ...updates,
      updatedAt: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function saveEmailCode(email, code) {
  const cleanEmail = String(email).trim().toLowerCase();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const { error } = await supabaseAdmin
    .from("email_codes")
    .upsert({ email: cleanEmail, code: String(code), expiresAt });

  if (error) throw error;
}

export async function checkEmailCode(email, code) {
  const cleanEmail = String(email).trim().toLowerCase();

  const { data, error } = await supabaseAdmin
    .from("email_codes")
    .select("*")
    .eq("email", cleanEmail)
    .maybeSingle();

  if (error) throw error;
  if (!data) return false;

  if (new Date(data.expiresAt).getTime() < Date.now()) {
    await clearEmailCode(cleanEmail);
    return false;
  }

  return String(data.code) === String(code);
}

export async function clearEmailCode(email) {
  const cleanEmail = String(email).trim().toLowerCase();

  const { error } = await supabaseAdmin
    .from("email_codes")
    .delete()
    .eq("email", cleanEmail);

  if (error) throw error;
}
