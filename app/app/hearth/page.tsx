import Link from "next/link";
import type { Metadata } from "next";
import { createClient, getUser } from "@/lib/supabase/server";
import { adapterConfigured } from "@/lib/adapter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Hearth",
  description: "Bring your idea to a session with the circle.",
};

const ACTS = [
  { n: 1, name: "Bring your idea", body: "Warm, structured prompts. No jargon, no pitch." },
  { n: 2, name: "Grounding", body: "The Researcher connects your idea to patterns and evidence." },
  { n: 3, name: "The witness", body: "You see how the extractive version of your idea works, so you can see it coming." },
  { n: 4, name: "The weave", body: "Extractive model, collective model, proposed synthesis. Side by side, reasoning shown." },
  { n: 5, name: "The Guardian's read", body: "Strengths first, always. Then the trajectory, in plain language." },
];

export default async function HearthPage() {
  const user = await getUser();
  const supabase = await createClient();
  const { data: sessions } = user
    ? await supabase
        .from("sessions")
        .select("id, title, status, current_act, updated_at")
        .order("updated_at", { ascending: false })
        .limit(5)
    : { data: null };

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">The Hearth</h1>
      <p className="mt-4 text-muted leading-relaxed">
        A session is a gathering, not a chat box. Five acts, at your pace. Save and
        come back whenever you need. There is no time pressure here, ever.
      </p>
      {!adapterConfigured() && (
        <p className="mt-4 rounded-md border border-line bg-surface p-4 text-muted">
          The circle&apos;s reasoning is not connected on this instance yet. You can
          still bring and save your idea. The remaining acts unlock when the steward
          connects the model.
        </p>
      )}

      <ol className="mt-8 grid gap-3">
        {ACTS.map((a) => (
          <li key={a.n} className="rounded-lg border border-line bg-surface p-4 flex gap-4">
            <span aria-hidden="true" className="text-2xl font-bold text-ember">
              {a.n}
            </span>
            <div>
              <h2 className="font-semibold">{a.name}</h2>
              <p className="text-sm text-muted mt-1">{a.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href="/hearth/new"
          className="rounded-md bg-ember-deep text-white dark:text-background px-6 py-3 font-medium hover:opacity-90"
        >
          Start a session
        </Link>
        <Link
          href="/hearth/sessions"
          className="rounded-md border border-line px-6 py-3 font-medium hover:border-ember"
        >
          My sessions
        </Link>
      </div>

      {sessions && sessions.length > 0 && (
        <section aria-labelledby="recent-heading" className="mt-10">
          <h2 id="recent-heading" className="text-xl font-bold">
            Pick up where you left off
          </h2>
          <ul className="mt-4 grid gap-2">
            {sessions.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/hearth/s/${s.id}`}
                  className="block rounded-md border border-line bg-surface px-4 py-3 hover:border-ember"
                >
                  <span className="font-medium">{s.title}</span>
                  <span className="block text-sm text-muted mt-0.5">
                    {s.status === "completed" ? "Completed" : `Act ${s.current_act} of 5`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-sm text-muted">
        Your sessions are private to you, exportable, and deletable at any time.
        Nothing you share here enters the public commons without anonymization,
        review, and your explicit consent.
      </p>
    </div>
  );
}
