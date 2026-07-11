"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  adapterConfigured,
  groundIdea,
  witnessTestimony,
  weaveModels,
  guardianRead,
  type IdeaInput,
  type WitnessOutput,
} from "@/lib/adapter";

async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/auth/sign-in?next=/hearth");
  return { supabase, user: data.user };
}

export async function startSession(formData: FormData) {
  const { supabase, user } = await requireUser();
  const idea: IdeaInput = {
    what: String(formData.get("what") ?? "").trim(),
    who: String(formData.get("who") ?? "").trim(),
    money: String(formData.get("money") ?? "").trim(),
    worries: String(formData.get("worries") ?? "").trim(),
  };
  if (!idea.what || !idea.who) redirect("/hearth/new?error=empty");

  const title = idea.what.slice(0, 80);
  const { data: session, error } = await supabase
    .from("sessions")
    .insert({ user_id: user.id, title, current_act: 2 })
    .select("id")
    .single();
  if (error || !session) redirect(`/hearth/new?error=${encodeURIComponent(error?.message ?? "session")}`);

  await supabase.from("session_stages").insert({
    session_id: session.id,
    act: 1,
    input: idea as unknown as Record<string, unknown>,
    output: null,
  });

  redirect(`/hearth/s/${session.id}`);
}

/** Runs the next act. Deterministic orchestration; model only where reasoning happens. */
export async function runNextAct(formData: FormData) {
  const { supabase, user } = await requireUser();
  const sessionId = String(formData.get("session_id") ?? "");

  const { data: session } = await supabase
    .from("sessions")
    .select("id, current_act, status, user_id")
    .eq("id", sessionId)
    .single();
  if (!session || session.user_id !== user.id) redirect("/hearth/sessions");
  if (session.status === "completed") redirect(`/hearth/s/${sessionId}`);
  if (!adapterConfigured()) redirect(`/hearth/s/${sessionId}?error=adapter`);

  const { data: act1 } = await supabase
    .from("session_stages")
    .select("input")
    .eq("session_id", sessionId)
    .eq("act", 1)
    .single();
  const idea = act1?.input as unknown as IdeaInput;
  if (!idea) redirect(`/hearth/s/${sessionId}?error=missing-idea`);

  const act = session.current_act;
  try {
    if (act === 2) {
      const grounding = await groundIdea(idea);
      await supabase.from("session_stages").insert({
        session_id: sessionId,
        act: 2,
        output: grounding as unknown as Record<string, unknown>,
      });
      await supabase.from("sessions").update({ current_act: 3, updated_at: new Date().toISOString() }).eq("id", sessionId);
    } else if (act === 3) {
      const witness = await witnessTestimony(idea);
      // Quarantined: witness output goes to its own table, scoped to this
      // session, deleted with it. It never enters the commons.
      await supabase.from("witness_testimony").insert({
        session_id: sessionId,
        content: witness as unknown as Record<string, unknown>,
      });
      await supabase.from("session_stages").insert({ session_id: sessionId, act: 3, output: { framed: true } });
      await supabase.from("sessions").update({ current_act: 4, updated_at: new Date().toISOString() }).eq("id", sessionId);
    } else if (act === 4) {
      const [{ data: act2 }, { data: witnessRow }] = await Promise.all([
        supabase.from("session_stages").select("output").eq("session_id", sessionId).eq("act", 2).single(),
        supabase.from("witness_testimony").select("content").eq("session_id", sessionId).order("created_at", { ascending: false }).limit(1).single(),
      ]);
      const weave = await weaveModels(
        idea,
        act2?.output as { cards: [] } | null,
        witnessRow?.content as unknown as WitnessOutput | null
      );
      await supabase.from("session_stages").insert({
        session_id: sessionId,
        act: 4,
        output: weave as unknown as Record<string, unknown>,
      });
      await supabase.from("sessions").update({ current_act: 5, updated_at: new Date().toISOString() }).eq("id", sessionId);
    } else if (act === 5) {
      const { data: act4 } = await supabase
        .from("session_stages").select("output").eq("session_id", sessionId).eq("act", 4).single();
      const read = await guardianRead(idea, act4?.output as never);
      await supabase.from("session_stages").insert({
        session_id: sessionId,
        act: 5,
        output: read as unknown as Record<string, unknown>,
      });
      await supabase.from("sessions").update({ status: "completed", updated_at: new Date().toISOString() }).eq("id", sessionId);
    }
  } catch {
    redirect(`/hearth/s/${sessionId}?error=model`);
  }

  revalidatePath(`/hearth/s/${sessionId}`);
  redirect(`/hearth/s/${sessionId}`);
}

export async function deleteSession(formData: FormData) {
  const { supabase, user } = await requireUser();
  const sessionId = String(formData.get("session_id") ?? "");
  // Real deletion. Cascades to stages and quarantined witness testimony.
  await supabase.from("sessions").delete().eq("id", sessionId).eq("user_id", user.id);
  revalidatePath("/hearth/sessions");
  redirect("/hearth/sessions");
}

export async function offerToShowcase(formData: FormData) {
  const { supabase, user } = await requireUser();
  const sessionId = String(formData.get("session_id") ?? "");
  const story = String(formData.get("story") ?? "").trim();
  const consentShowcase = formData.get("consent_showcase") === "on";
  const consentDistill = formData.get("consent_distill") === "on";
  if (!story || (!consentShowcase && !consentDistill)) {
    redirect(`/hearth/s/${sessionId}?error=consent`);
  }

  await supabase.from("showcase_offers").insert({
    user_id: user.id,
    session_id: sessionId,
    story_md: story,
    consent_showcase: consentShowcase,
    consent_distill: consentDistill,
  });
  redirect(`/hearth/s/${sessionId}?offered=1`);
}
