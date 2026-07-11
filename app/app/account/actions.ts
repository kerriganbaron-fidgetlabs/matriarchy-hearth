"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/auth/sign-in?next=/account");
  return { supabase, user: data.user };
}

export async function updateProfile(formData: FormData) {
  const { supabase, user } = await requireUser();
  const handle = String(formData.get("handle") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") ?? "").trim();
  const pronouns = String(formData.get("pronouns") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const discoverable = formData.get("is_discoverable") === "on";

  const { error } = await supabase
    .from("profiles")
    .update({
      handle,
      display_name: displayName || null,
      pronouns: pronouns || null,
      bio: bio || null,
      is_discoverable: discoverable,
    })
    .eq("id", user.id);

  revalidatePath("/account");
  redirect(`/account${error ? `?error=${encodeURIComponent(error.message)}` : "?saved=1"}`);
}

export async function deleteAccount(formData: FormData) {
  const { user } = await requireUser();
  const confirmation = String(formData.get("confirmation") ?? "");
  if (confirmation !== "delete my account") redirect("/account?error=confirmation");

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!serviceKey || !url) redirect("/account?error=deletion-unavailable");

  // GDPR erasure: deleting the auth user cascades through profiles into every
  // UGC table (sessions, stages, witness testimony, posts, reactions, blocks).
  const admin = createAdminClient(url, serviceKey, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) redirect(`/account?error=${encodeURIComponent(error.message)}`);

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/?deleted=1");
}
