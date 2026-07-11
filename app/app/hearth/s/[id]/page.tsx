import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient, getUser } from "@/lib/supabase/server";
import { adapterConfigured, type GroundingCard, type GuardianOutput, type WeaveOutput, type WitnessOutput, type IdeaInput } from "@/lib/adapter";
import { runNextAct, offerToShowcase } from "../../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Session" };

const ACT_NAMES = ["", "Bring your idea", "Grounding", "The witness", "The weave", "The Guardian's read"];

export default async function SessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; offered?: string }>;
}) {
  const { id } = await params;
  const { error, offered } = await searchParams;
  const user = await getUser();
  if (!user) notFound();

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("sessions")
    .select("id, title, status, current_act")
    .eq("id", id)
    .single();
  if (!session) notFound();

  const [{ data: stages }, { data: witnessRows }] = await Promise.all([
    supabase.from("session_stages").select("act, input, output").eq("session_id", id).order("act"),
    supabase.from("witness_testimony").select("content").eq("session_id", id).order("created_at", { ascending: false }).limit(1),
  ]);

  const byAct = new Map<number, { input: unknown; output: unknown }>();
  for (const s of stages ?? []) byAct.set(s.act, { input: s.input, output: s.output });

  const idea = byAct.get(1)?.input as IdeaInput | undefined;
  const grounding = byAct.get(2)?.output as { cards: GroundingCard[] } | null | undefined;
  const witness = (witnessRows?.[0]?.content ?? null) as WitnessOutput | null;
  const weave = byAct.get(4)?.output as WeaveOutput | null | undefined;
  const guardian = byAct.get(5)?.output as GuardianOutput | null | undefined;

  const completed = session.status === "completed";
  const nextActName = ACT_NAMES[session.current_act];

  return (
    <div className="max-w-3xl">
      <p className="text-sm text-muted">
        {completed ? "Session complete" : `Act ${session.current_act} of 5 is next`}
      </p>
      <h1 className="mt-1 text-3xl font-bold">{session.title}</h1>

      {/* Progress, screen-reader sensible */}
      <ol aria-label="Session progress" className="mt-6 flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const done = completed || n < session.current_act;
          return (
            <li
              key={n}
              className={`rounded-full border px-3 py-1 text-sm ${
                done ? "border-moss text-moss" : "border-line text-muted"
              }`}
            >
              {done ? "Done: " : ""}
              {ACT_NAMES[n]}
            </li>
          );
        })}
      </ol>

      {error === "adapter" && (
        <p role="alert" className="mt-6 rounded-md border border-line bg-surface p-4 text-muted">
          The circle&apos;s reasoning is not connected on this instance yet. Your idea
          is saved. Come back when the steward has connected the model.
        </p>
      )}
      {error === "model" && (
        <p role="alert" className="mt-6 rounded-md border border-ember bg-surface p-4">
          The circle could not finish that act. Nothing was lost. Please try again in
          a moment.
        </p>
      )}
      {offered && (
        <p role="status" className="mt-6 rounded-md border border-moss bg-surface p-4">
          Thank you. Your offer is with the stewards. Consent can be withdrawn at any
          time from your account page.
        </p>
      )}

      {/* Act 1 */}
      {idea && (
        <section aria-labelledby="act1" className="mt-8">
          <h2 id="act1" className="text-xl font-bold">
            1 · Your idea
          </h2>
          <dl className="mt-3 rounded-lg border border-line bg-surface p-4 grid gap-3">
            <div>
              <dt className="font-medium">What you are building</dt>
              <dd className="text-muted whitespace-pre-wrap">{idea.what}</dd>
            </div>
            <div>
              <dt className="font-medium">Who it is for</dt>
              <dd className="text-muted whitespace-pre-wrap">{idea.who}</dd>
            </div>
            {idea.money && (
              <div>
                <dt className="font-medium">Where money comes in</dt>
                <dd className="text-muted whitespace-pre-wrap">{idea.money}</dd>
              </div>
            )}
            {idea.worries && (
              <div>
                <dt className="font-medium">What worries you</dt>
                <dd className="text-muted whitespace-pre-wrap">{idea.worries}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {/* Act 2 */}
      {grounding?.cards && (
        <section aria-labelledby="act2" className="mt-8">
          <h2 id="act2" className="text-xl font-bold">
            2 · Grounding
          </h2>
          <p className="mt-1 text-sm text-muted">Others have done this shape. Here is how.</p>
          <ul className="mt-3 grid gap-3">
            {grounding.cards.map((c, i) => (
              <li key={i} className="rounded-lg border border-line bg-surface p-4">
                <h3 className="font-semibold">{c.title}</h3>
                <p className="mt-1 text-muted">{c.summary}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm text-ember">Go deeper</summary>
                  <p className="mt-2 text-muted leading-relaxed">{c.detail}</p>
                  {c.kbSlug && (
                    <a href={`/commons/k/${c.kbSlug}`} className="mt-2 inline-block text-sm text-ember underline underline-offset-2">
                      Read the pattern in the commons
                    </a>
                  )}
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Act 3 */}
      {witness && (
        <section aria-labelledby="act3" className="mt-8">
          <h2 id="act3" className="text-xl font-bold">
            3 · The witness
          </h2>
          <div className="mt-3 rounded-lg border-2 border-plum bg-surface p-4">
            <p className="text-sm font-medium text-plum">
              This voice is consulted, not seated. Here is how the extractive version
              of your idea works, so you can see it coming.
            </p>
            <p className="mt-3 text-muted leading-relaxed whitespace-pre-wrap">{witness.testimony}</p>
            {witness.mechanisms?.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2">
                {witness.mechanisms.map((m, i) => (
                  <li key={i} className="text-sm rounded-full border border-line px-3 py-1 text-muted">
                    {m}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* Act 4 */}
      {weave && (
        <section aria-labelledby="act4" className="mt-8">
          <h2 id="act4" className="text-xl font-bold">
            4 · The weave
          </h2>
          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            {(
              [
                ["The extractive model", weave.extractive],
                ["The collective model", weave.collective],
                ["A proposed synthesis", weave.synthesis],
              ] as const
            ).map(([label, m]) => (
              <div key={label} className="rounded-lg border border-line bg-surface p-4">
                <h3 className="font-semibold">{label}</h3>
                <p className="mt-2 text-muted leading-relaxed">{m?.model}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer text-sm text-ember">Show the reasoning</summary>
                  <p className="mt-2 text-sm text-muted leading-relaxed">{m?.reasoning}</p>
                </details>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Act 5 */}
      {guardian && (
        <section aria-labelledby="act5" className="mt-8">
          <h2 id="act5" className="text-xl font-bold">
            5 · The Guardian&apos;s read
          </h2>
          <div className="mt-3 rounded-lg border border-line bg-surface p-4">
            <h3 className="font-semibold text-moss">Strengths first</h3>
            <ul className="mt-2 list-disc ms-5 text-muted">
              {guardian.strengths?.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
            <h3 className="mt-4 font-semibold">Trajectory</h3>
            <p className="mt-1 text-muted leading-relaxed">{guardian.trajectory}</p>
            <details className="mt-4">
              <summary className="cursor-pointer text-sm text-ember">Tier detail</summary>
              <ul className="mt-2 grid gap-2">
                {guardian.tier1?.map((t, i) => (
                  <li key={i} className="rounded-md border border-line p-3">
                    <span className="font-medium">{t.criterion}:</span> {t.verdict}
                    <p className="text-sm text-muted mt-1">{t.note}</p>
                  </li>
                ))}
              </ul>
            </details>
            {guardian.pathForward && (
              <div className="mt-4 rounded-md border border-line p-3">
                <h3 className="font-semibold">
                  {guardian.hardFail ? "The one structural thing to change, and the path" : "The next step"}
                </h3>
                <p className="mt-1 text-muted leading-relaxed">{guardian.pathForward}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Continue */}
      {!completed && (
        <form action={runNextAct} className="mt-10">
          <input type="hidden" name="session_id" value={session.id} />
          <button
            type="submit"
            disabled={!adapterConfigured()}
            className="rounded-md bg-ember-deep text-white dark:text-background px-6 py-3 font-medium hover:opacity-90 disabled:opacity-50"
          >
            Continue to act {session.current_act}: {nextActName}
          </button>
          <p className="mt-2 text-sm text-muted">
            This can take up to a minute. Your session is saved either way.
          </p>
        </form>
      )}

      {/* Session end: consent flow */}
      {completed && (
        <section aria-labelledby="offer-heading" className="mt-10 rounded-lg border border-line bg-surface p-4">
          <h2 id="offer-heading" className="text-xl font-bold">
            Share your story, if you want to
          </h2>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            Entirely optional. Your session stays private unless you choose otherwise.
            Distilled knowledge is anonymized by checklist and reviewed before it ever
            reaches the commons.
          </p>
          <form action={offerToShowcase} className="mt-4 flex flex-col gap-3">
            <input type="hidden" name="session_id" value={session.id} />
            <label htmlFor="story" className="font-medium">
              Your story, in your words
            </label>
            <textarea
              id="story"
              name="story"
              rows={5}
              className="rounded-md border border-line bg-background px-4 py-2"
            />
            <label className="flex items-start gap-2">
              <input type="checkbox" name="consent_showcase" className="mt-1" />
              <span>I consent to this story appearing in the public Showcase, under my chosen name.</span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" name="consent_distill" className="mt-1" />
              <span>I offer my case for anonymized distillation into the commons knowledge base.</span>
            </label>
            <button
              type="submit"
              className="self-start rounded-md border border-line px-5 py-2.5 font-medium hover:border-ember"
            >
              Offer with consent
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
