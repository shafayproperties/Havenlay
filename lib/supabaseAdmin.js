import { createClient } from "@supabase/supabase-js";

const options = { auth: { persistSession: false, autoRefreshToken: false } };
let client;

function make() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server environment variables are missing.");
  return createClient(url, key, options);
}

// Created on first use, so the build works before the keys are added
export const supabaseAdmin = new Proxy(
  {},
  {
    get: (_, prop) => {
      const value = (client ||= make())[prop];
      return typeof value === "function" ? value.bind(client) : value;
    },
  }
);

// A throwaway client, so signing a host in never changes the admin client's session
export async function passwordIsCorrect(email, password) {
  if (!password) return false;
  const { error } = await make().auth.signInWithPassword({ email, password });
  return !error || error.code === "email_not_confirmed";
}
