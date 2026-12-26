import crypto from "node:crypto";
import { supabaseAdmin } from "./supabaseAdmin";

export async function createHost({ fullName, phone, email, password }) {
  const cleanEmail = String(email).trim().toLowerCase();

  const { data: existing } = await supabaseAdmin
    .from("vendors")
    .select("*")
    .eq("email", cleanEmail)
    .maybeSingle();

  if (existing) return { host: existing, existing: true };

  let authUser = null;
  const { data: created, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email: cleanEmail,
    password: password || crypto.randomBytes(16).toString("hex"),
    email_confirm: false,
  });

  if (authError) {
    if (authError.code === "email_exists") {
      const { data: list, error: listError } = await supabaseAdmin.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      if (listError) throw listError;
      authUser = list.users.find((u) => u.email?.toLowerCase() === cleanEmail);
      if (!authUser) throw authError;
    } else {
      throw authError;
    }
  } else {
    authUser = created.user;
  }

  const vendorCode = "SHF-" + crypto.randomBytes(3).toString("hex").toUpperCase();

  const { data: host, error } = await supabaseAdmin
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

  if (error) {
    if (error.code === "23505") {
      const { data: again } = await supabaseAdmin
        .from("vendors")
        .select("*")
        .eq("email", cleanEmail)
        .maybeSingle();
      if (again) return { host: again, existing: true };
    }
    throw error;
  }

  return { host, existing: false };
}

export async function findHost({ email, vendorCode, id }) {
  let query = supabaseAdmin.from("vendors").select("*");
  if (id) query = query.eq("id", id);
  else if (vendorCode) query = query.eq("vendorCode", String(vendorCode).trim().toUpperCase());
  else if (email) query = query.eq("email", String(email).trim().toLowerCase());
  else return null;

  const { data } = await query.maybeSingle();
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
  const { data: record } = await supabaseAdmin
    .from("email_codes")
    .select("*")
    .eq("email", cleanEmail)
    .maybeSingle();

  if (!record) return { ok: false, error: "No code was sent to this email." };
  if (new Date(record.expiresAt).getTime() < Date.now()) {
    await supabaseAdmin.from("email_codes").delete().eq("email", cleanEmail);
    return { ok: false, error: "This code has expired. Request a new one." };
  }
  if (record.code !== String(code).trim()) {
    return { ok: false, error: "The code you entered is not correct." };
  }
  return { ok: true };
}

export async function clearEmailCode(email) {
  const cleanEmail = String(email).trim().toLowerCase();
  await supabaseAdmin.from("email_codes").delete().eq("email", cleanEmail);
}