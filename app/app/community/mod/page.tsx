import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient, getProfile, supabaseConfigured } from "@/lib/supabase/server";
import { moderatePost, resolveReport, applyUserAction } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Moderation queue" };

export default async function ModQueuePage() {
  if (!supabaseConfigured()) redirect("/community");
  const profile = await getProfile();
  if (!profile || profile.trust_level !== "steward") redirect("/community");

  const supabase = await createClient();

  // MFA posture: steward actions should run at aal2 once factors are enrolled.
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const needsMfaStepUp = aal?.nextLevel === "aal2" && aal?.currentLevel !== "aal2";
  const noFactorsYet = aal?.nextLevel === "aal1";
  if (needsMfaStepUp) redirect("/account?mfa=required");

  const [{ data: reports }, { data: held }] = await Promise.all([
    supabase
      .from("reports")
      .select("id, reason, context, created_at, post_id, profile_id, posts(id, body, author_id, thread_id, classifier_score)")
      .eq("status", "open")
      .order("created_at"),
    supabase
      .from("posts")
      .select("id, body, author_id, thread_id, created_at, classifier_score")
      .eq("held_for_review", true)
      .eq("is_hidden", false)
      .order("classifier_score", { ascending: false, nullsFirst: false }),
  ]);

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Moderation queue</h1>
      <p className="mt-2 text-muted">
        Graduated response, conversation first. Automated signals only rank this
        queue. Humans decide.
      </p>
      {noFactorsYet && (
        <p role="alert" className="mt-4 rounded-md border border-ember bg-surface p-3">
          You have no second factor enrolled. Steward accounts should enroll one in{" "}
          <Link href="/account" className="text-ember underline underline-offset-2">
            account settings
          </Link>{" "}
          before continuing regular moderation work.
        </p>
      )}

      <section aria-labelledby="held-heading" className="mt-8">
        <h2 id="held-heading" className="text-xl font-bold">
          Held for review ({(held ?? []).length})
        </h2>
        <ul className="mt-4 grid gap-3">
          {(held ?? []).map((p) => (
            <li key={p.id} className="rounded-lg border border-line bg-surface p-4">
              <p className="text-sm text-muted">
                {new Date(p.created_at).toLocaleString("en-GB")}
                {p.classifier_score != null && ` · classifier score ${p.classifier_score}`}
                {" · "}
                <Link href={`/community/t/${p.thread_id}`} className="underline underline-offset-2">
                  view thread
                </Link>
              </p>
              <p className="mt-2 whitespace-pre-wrap">{p.body}</p>
              <div className="mt-3 flex gap-2">
                <form action={moderatePost}>
                  <input type="hidden" name="post_id" value={p.id} />
                  <input type="hidden" name="action" value="approve" />
                  <button type="submit" className="rounded-md border border-line px-3 py-1.5 hover:border-moss">
                    Approve
                  </button>
                </form>
                <form action={moderatePost}>
                  <input type="hidden" name="post_id" value={p.id} />
                  <input type="hidden" name="action" value="hide" />
                  <input type="hidden" name="reason" value="held post declined at review" />
                  <button type="submit" className="rounded-md border border-line px-3 py-1.5 hover:border-ember">
                    Hide
                  </button>
                </form>
              </div>
            </li>
          ))}
          {(held ?? []).length === 0 && <li className="text-muted">Nothing held. Good.</li>}
        </ul>
      </section>

      <section aria-labelledby="reports-heading" className="mt-10">
        <h2 id="reports-heading" className="text-xl font-bold">
          Open reports ({(reports ?? []).length})
        </h2>
        <ul className="mt-4 grid gap-3">
          {(reports ?? []).map((r) => {
            const post = Array.isArray(r.posts) ? r.posts[0] : r.posts;
            return (
              <li key={r.id} className="rounded-lg border border-line bg-surface p-4">
                <p className="text-sm text-muted">
                  Reported {new Date(r.created_at).toLocaleString("en-GB")} · reason: {r.reason}
                </p>
                {post && (
                  <>
                    <p className="mt-2 whitespace-pre-wrap border-l-2 border-line pl-3">{post.body}</p>
                    <p className="mt-1 text-sm">
                      <Link href={`/community/t/${post.thread_id}`} className="text-ember underline underline-offset-2">
                        View in thread
                      </Link>
                    </p>
                  </>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  {post && (
                    <form action={moderatePost}>
                      <input type="hidden" name="post_id" value={post.id} />
                      <input type="hidden" name="action" value="hide" />
                      <input type="hidden" name="reason" value={`report: ${r.reason}`} />
                      <button type="submit" className="rounded-md border border-line px-3 py-1.5 hover:border-ember">
                        Hide post
                      </button>
                    </form>
                  )}
                  <form action={resolveReport}>
                    <input type="hidden" name="report_id" value={r.id} />
                    <input type="hidden" name="status" value="dismissed" />
                    <button type="submit" className="rounded-md border border-line px-3 py-1.5 hover:border-moss">
                      Dismiss
                    </button>
                  </form>
                  <form action={resolveReport}>
                    <input type="hidden" name="report_id" value={r.id} />
                    <input type="hidden" name="status" value="actioned" />
                    <button type="submit" className="rounded-md border border-line px-3 py-1.5 hover:border-moss">
                      Mark actioned
                    </button>
                  </form>
                  {post && (
                    <details>
                      <summary className="cursor-pointer text-sm text-muted hover:text-foreground py-1.5">
                        Graduated response
                      </summary>
                      <form action={applyUserAction} className="mt-2 flex flex-col gap-2 rounded-md border border-line p-3">
                        <input type="hidden" name="user_id" value={post.author_id} />
                        <label htmlFor={`action-${r.id}`} className="text-sm font-medium">
                          Action
                        </label>
                        <select id={`action-${r.id}`} name="action" className="rounded-md border border-line bg-background px-2 py-1.5">
                          <option value="note">Note (conversation first)</option>
                          <option value="cooldown">Cooldown</option>
                          <option value="silence">Temporary silence</option>
                          <option value="ban">Ban (reserved, documented, appealable)</option>
                        </select>
                        <label htmlFor={`hours-${r.id}`} className="text-sm font-medium">
                          Duration in hours (0 = indefinite)
                        </label>
                        <input id={`hours-${r.id}`} name="hours" type="number" min={0} defaultValue={24} className="rounded-md border border-line bg-background px-2 py-1.5" />
                        <label htmlFor={`why-${r.id}`} className="text-sm font-medium">
                          Reason (logged)
                        </label>
                        <input id={`why-${r.id}`} name="reason" required className="rounded-md border border-line bg-background px-2 py-1.5" />
                        <button type="submit" className="self-start rounded-md border border-line px-3 py-1.5 hover:border-ember">
                          Apply
                        </button>
                      </form>
                    </details>
                  )}
                </div>
              </li>
            );
          })}
          {(reports ?? []).length === 0 && <li className="text-muted">No open reports.</li>}
        </ul>
      </section>
    </div>
  );
}
