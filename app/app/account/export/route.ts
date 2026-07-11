import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Data export: everything this account owns, as JSON.
export async function GET() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return NextResponse.json({ error: "not signed in" }, { status: 401 });
  const uid = userData.user.id;

  const [profile, sessions, stages, witness, posts, threads, offers] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).single(),
    supabase.from("sessions").select("*").eq("user_id", uid),
    supabase.from("session_stages").select("*, sessions!inner(user_id)").eq("sessions.user_id", uid),
    supabase.from("witness_testimony").select("*, sessions!inner(user_id)").eq("sessions.user_id", uid),
    supabase.from("posts").select("*").eq("author_id", uid),
    supabase.from("threads").select("*").eq("author_id", uid),
    supabase.from("showcase_offers").select("*").eq("user_id", uid),
  ]);

  const payload = {
    exported_at: new Date().toISOString(),
    profile: profile.data,
    sessions: sessions.data,
    session_stages: stages.data,
    witness_testimony: witness.data,
    posts: posts.data,
    threads: threads.data,
    showcase_offers: offers.data,
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="matriarchy-hearth-export.json"',
    },
  });
}
