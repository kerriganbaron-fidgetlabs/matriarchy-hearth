import type { Metadata } from "next";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { Markdown } from "@/components/markdown";

export const metadata: Metadata = {
  title: "Showcase",
  description: "Founder stories, shared with consent.",
};

// ISR is acceptable here per the plan: showcase content is consent-based and
// curated, not live UGC. Withdrawn consent still propagates within minutes.
export const revalidate = 300;

export default async function ShowcasePage() {
  const stories = supabaseConfigured()
    ? (
        await (await createClient())
          .from("showcase_offers")
          .select("id, story_md, created_at")
          .eq("status", "published")
          .order("created_at", { ascending: false })
      ).data
    : null;

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Showcase</h1>
      <p className="mt-4 text-muted leading-relaxed">
        Founders who grew with the Hearth, telling it in their own words. Every story
        here is shared by explicit consent, and consent can be withdrawn at any time.
      </p>
      <div className="mt-8 grid gap-6">
        {(stories ?? []).map((s) => (
          <article key={s.id} className="rounded-lg border border-line bg-surface p-6">
            <Markdown>{s.story_md}</Markdown>
          </article>
        ))}
        {(stories ?? []).length === 0 && (
          <p className="text-muted">
            No stories yet. The first founders are still on their journeys. This page
            fills at the pace of real outcomes, not marketing calendars.
          </p>
        )}
      </div>
    </div>
  );
}
