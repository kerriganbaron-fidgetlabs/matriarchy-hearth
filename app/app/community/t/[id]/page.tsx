import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient, getUser, supabaseConfigured } from "@/lib/supabase/server";
import { createPost, toggleReaction, reportPost, blockUser, muteUser } from "../../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Thread" };

const REACTION_LABELS: Record<string, string> = {
  heart: "Heart",
  sparkle: "Sparkle",
  strength: "Strength",
  witness: "Witness",
};

export default async function ThreadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; reported?: string }>;
}) {
  if (!supabaseConfigured()) notFound();
  const { id } = await params;
  const { error, reported } = await searchParams;

  const supabase = await createClient();
  const user = await getUser();

  const { data: thread } = await supabase
    .from("threads")
    .select("id, title, is_locked, slow_mode_seconds, space_id, spaces(slug, name)")
    .eq("id", id)
    .single();
  if (!thread) notFound();

  let excluded: string[] = [];
  if (user) {
    const [{ data: blocks }, { data: mutes }] = await Promise.all([
      supabase.from("blocks").select("blocked_id").eq("blocker_id", user.id),
      supabase.from("mutes").select("muted_id").eq("muter_id", user.id),
    ]);
    excluded = [
      ...(blocks ?? []).map((b) => b.blocked_id),
      ...(mutes ?? []).map((m) => m.muted_id),
    ];
  }

  let postsQuery = supabase
    .from("posts")
    .select("id, body, created_at, author_id, held_for_review, is_hidden, profiles(handle, display_name), reactions(kind, user_id)")
    .eq("thread_id", id)
    .order("created_at")
    .limit(200);
  if (excluded.length > 0) {
    postsQuery = postsQuery.not("author_id", "in", `(${excluded.join(",")})`);
  }
  const { data: posts } = await postsQuery;

  const space = Array.isArray(thread.spaces) ? thread.spaces[0] : thread.spaces;

  return (
    <div className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/community" className="underline underline-offset-2 hover:text-foreground">
          Community
        </Link>{" "}
        /{" "}
        <Link
          href={`/community/${space?.slug}`}
          className="underline underline-offset-2 hover:text-foreground"
        >
          {space?.name}
        </Link>
      </nav>
      <h1 className="mt-2 text-3xl font-bold">{thread.title}</h1>
      {thread.slow_mode_seconds > 0 && (
        <p className="mt-2 text-sm text-muted">
          Slow mode is on: one post every {Math.round(thread.slow_mode_seconds / 60)} minutes per person.
        </p>
      )}

      {reported && (
        <p role="status" className="mt-4 rounded-md border border-moss bg-surface p-3">
          Thank you. Your report is in the stewards&apos; queue.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-md border border-ember bg-surface p-3">
          That did not work: {decodeURIComponent(error)}
        </p>
      )}

      <ol className="mt-8 grid gap-4">
        {(posts ?? []).map((p) => {
          const profile = Array.isArray(p.profiles) ? p.profiles[0] : p.profiles;
          const counts = new Map<string, number>();
          for (const r of p.reactions ?? []) counts.set(r.kind, (counts.get(r.kind) ?? 0) + 1);
          return (
            <li key={p.id} className="rounded-lg border border-line bg-surface p-4">
              <p className="text-sm text-muted">
                {profile?.display_name ?? profile?.handle ?? "member"} ·{" "}
                {new Date(p.created_at).toLocaleString("en-GB")}
                {p.held_for_review && " · held for review"}
                {p.is_hidden && " · hidden"}
              </p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed">{p.body}</p>

              <div className="mt-3 flex flex-wrap gap-2 items-center">
                {Object.keys(REACTION_LABELS).map((kind) => (
                  <form key={kind} action={toggleReaction}>
                    <input type="hidden" name="post_id" value={p.id} />
                    <input type="hidden" name="thread_id" value={thread.id} />
                    <input type="hidden" name="kind" value={kind} />
                    <button
                      type="submit"
                      disabled={!user}
                      className="text-sm rounded-full border border-line px-3 py-1 hover:border-ember disabled:opacity-50"
                      aria-label={`React with ${REACTION_LABELS[kind]}`}
                    >
                      {REACTION_LABELS[kind]}
                      {(counts.get(kind) ?? 0) > 0 && ` ${counts.get(kind)}`}
                    </button>
                  </form>
                ))}

                {user && user.id !== p.author_id && (
                  <details className="text-sm">
                    <summary className="cursor-pointer text-muted hover:text-foreground py-1 px-2">
                      More
                    </summary>
                    <div className="mt-2 flex flex-col gap-2 rounded-md border border-line p-3">
                      <form action={reportPost} className="flex flex-col gap-2">
                        <input type="hidden" name="post_id" value={p.id} />
                        <input type="hidden" name="thread_id" value={thread.id} />
                        <label htmlFor={`reason-${p.id}`} className="font-medium">
                          Report this post
                        </label>
                        <input
                          id={`reason-${p.id}`}
                          name="reason"
                          required
                          placeholder="What happened"
                          className="rounded-md border border-line bg-background px-3 py-1.5"
                        />
                        <button type="submit" className="self-start rounded-md border border-line px-3 py-1 hover:border-ember">
                          Send report
                        </button>
                      </form>
                      <form action={blockUser}>
                        <input type="hidden" name="user_id" value={p.author_id} />
                        <input type="hidden" name="back" value={`/community/t/${thread.id}`} />
                        <button type="submit" className="rounded-md border border-line px-3 py-1 hover:border-ember">
                          Block this member
                        </button>
                      </form>
                      <form action={muteUser}>
                        <input type="hidden" name="user_id" value={p.author_id} />
                        <input type="hidden" name="back" value={`/community/t/${thread.id}`} />
                        <button type="submit" className="rounded-md border border-line px-3 py-1 hover:border-ember">
                          Mute this member
                        </button>
                      </form>
                    </div>
                  </details>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {user && !thread.is_locked ? (
        <section aria-labelledby="reply-heading" className="mt-10">
          <h2 id="reply-heading" className="text-xl font-bold">
            Reply
          </h2>
          <form action={createPost} className="mt-4 flex flex-col gap-3">
            <input type="hidden" name="thread_id" value={thread.id} />
            <label htmlFor="body" className="sr-only">
              Your reply
            </label>
            <textarea
              id="body"
              name="body"
              required
              rows={4}
              maxLength={20000}
              className="rounded-md border border-line bg-surface px-4 py-2"
            />
            <button
              type="submit"
              className="self-start rounded-md bg-ember-deep text-white dark:text-background px-5 py-2.5 font-medium hover:opacity-90"
            >
              Post reply
            </button>
          </form>
        </section>
      ) : !user ? (
        <p className="mt-10 text-muted">
          <Link
            href={`/auth/sign-in?next=/community/t/${thread.id}`}
            className="text-ember underline underline-offset-2"
          >
            Sign in
          </Link>{" "}
          to reply.
        </p>
      ) : (
        <p className="mt-10 text-muted">This thread is locked.</p>
      )}
    </div>
  );
}
