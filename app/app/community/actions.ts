"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/auth/sign-in?next=/community");
  return { supabase, user: data.user };
}

export async function createThread(formData: FormData) {
  const { supabase, user } = await requireUser();
  const spaceSlug = String(formData.get("space") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (title.length < 3 || body.length < 1) {
    redirect(`/community/${spaceSlug}?error=empty`);
  }

  const { data: space } = await supabase
    .from("spaces")
    .select("id, slug")
    .eq("slug", spaceSlug)
    .single();
  if (!space) redirect("/community?error=space");

  const { data: thread, error } = await supabase
    .from("threads")
    .insert({ space_id: space.id, author_id: user.id, title })
    .select("id")
    .single();
  if (error || !thread) redirect(`/community/${spaceSlug}?error=${encodeURIComponent(error?.message ?? "thread")}`);

  const { error: postError } = await supabase
    .from("posts")
    .insert({ thread_id: thread.id, author_id: user.id, body });
  if (postError) redirect(`/community/${spaceSlug}?error=${encodeURIComponent(postError.message)}`);

  revalidatePath(`/community/${spaceSlug}`);
  redirect(`/community/t/${thread.id}`);
}

export async function createPost(formData: FormData) {
  const { supabase, user } = await requireUser();
  const threadId = String(formData.get("thread_id") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!threadId || body.length < 1) redirect(`/community/t/${threadId}?error=empty`);

  const { error } = await supabase
    .from("posts")
    .insert({ thread_id: threadId, author_id: user.id, body });

  revalidatePath(`/community/t/${threadId}`);
  redirect(`/community/t/${threadId}${error ? `?error=${encodeURIComponent(error.message)}` : ""}`);
}

export async function toggleReaction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const postId = String(formData.get("post_id") ?? "");
  const threadId = String(formData.get("thread_id") ?? "");
  const kind = String(formData.get("kind") ?? "heart");

  const { data: existing } = await supabase
    .from("reactions")
    .select("post_id")
    .eq("post_id", postId)
    .eq("user_id", user.id)
    .eq("kind", kind)
    .maybeSingle();

  if (existing) {
    await supabase.from("reactions").delete()
      .eq("post_id", postId).eq("user_id", user.id).eq("kind", kind);
  } else {
    await supabase.from("reactions").insert({ post_id: postId, user_id: user.id, kind });
  }
  revalidatePath(`/community/t/${threadId}`);
}

export async function reportPost(formData: FormData) {
  const { supabase, user } = await requireUser();
  const postId = String(formData.get("post_id") ?? "");
  const threadId = String(formData.get("thread_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  if (!reason) redirect(`/community/t/${threadId}?error=reason`);

  await supabase.from("reports").insert({ reporter_id: user.id, post_id: postId, reason });
  redirect(`/community/t/${threadId}?reported=1`);
}

export async function blockUser(formData: FormData) {
  const { supabase, user } = await requireUser();
  const targetId = String(formData.get("user_id") ?? "");
  const back = String(formData.get("back") ?? "/community");
  await supabase.from("blocks").insert({ blocker_id: user.id, blocked_id: targetId });
  revalidatePath(back);
  redirect(back);
}

export async function muteUser(formData: FormData) {
  const { supabase, user } = await requireUser();
  const targetId = String(formData.get("user_id") ?? "");
  const back = String(formData.get("back") ?? "/community");
  await supabase.from("mutes").insert({ muter_id: user.id, muted_id: targetId });
  revalidatePath(back);
  redirect(back);
}

// --- Steward actions (RLS enforces is_steward server-side) ---

export async function moderatePost(formData: FormData) {
  const { supabase, user } = await requireUser();
  const postId = String(formData.get("post_id") ?? "");
  const action = String(formData.get("action") ?? "");
  const reason = String(formData.get("reason") ?? "moderation queue action");

  if (action === "hide" || action === "unhide") {
    await supabase
      .from("posts")
      .update({
        is_hidden: action === "hide",
        held_for_review: false,
        hidden_reason: action === "hide" ? reason : null,
      })
      .eq("id", postId);
    await supabase.from("moderation_actions").insert({
      actor_id: user.id,
      target_post_id: postId,
      action,
      reason,
    });
  } else if (action === "approve") {
    await supabase.from("posts").update({ held_for_review: false }).eq("id", postId);
  }
  revalidatePath("/community/mod");
  redirect("/community/mod");
}

export async function resolveReport(formData: FormData) {
  const { supabase } = await requireUser();
  const reportId = String(formData.get("report_id") ?? "");
  const status = String(formData.get("status") ?? "reviewed");
  await supabase.from("reports").update({ status }).eq("id", reportId);
  revalidatePath("/community/mod");
  redirect("/community/mod");
}

export async function applyUserAction(formData: FormData) {
  const { supabase, user } = await requireUser();
  const targetUserId = String(formData.get("user_id") ?? "");
  const action = String(formData.get("action") ?? "note");
  const reason = String(formData.get("reason") ?? "").trim() || "graduated response";
  const hours = Number(formData.get("hours") ?? 0);

  await supabase.from("moderation_actions").insert({
    actor_id: user.id,
    target_user_id: targetUserId,
    action,
    reason,
    expires_at: hours > 0 ? new Date(Date.now() + hours * 3600_000).toISOString() : null,
  });
  revalidatePath("/community/mod");
  redirect("/community/mod");
}
