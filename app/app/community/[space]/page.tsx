import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createClient, getUser, supabaseConfigured } from "@/lib/supabase/server";
import { createThread } from "../actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ space: string }>;
}): Promise<Metadata> {
  const { space } = await params;
  return { title: `${space} | Community` };
}

export default async function SpacePage({
  params,
  searchParams,
}: {
  params: Promise<{ space: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  if (!supabaseConfigured()) notFound();
  const { space: spaceSlug } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const user = await getUser();

  const { data: space } = await supabase
    .from("spaces")
    .select("id, slug, name, description, is_private, is_unindexed")
    .eq("slug", spaceSlug)
    .single();
  if (!space) notFound();

  // Query-level block/mute enforcement: exclude authors this viewer has blocked or muted.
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

  let query = supabase
    .from("threads")
    .select("id, title, created_at, last_post_at, author_id, is_locked")
    .eq("space_id", space.id)
    .order("last_post_at", { ascending: false })
    .limit(50);
  if (excluded.length > 0) {
    query = query.not("author_id", "in", `(${excluded.join(",")})`);
  }
  const { data: threads } = await query;

  return (
    <div className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/community" className="underline underline-offset-2 hover:text-foreground">
          Community
        </Link>{" "}
        / {space.name}
      </nav>
      <h1 className="mt-2 text-3xl font-bold">{space.name}</h1>
      {space.description && <p className="mt-2 text-muted">{space.description}</p>}
      {space.is_unindexed && (
        <meta name="robots" content="noindex, nofollow" />
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-md border border-ember bg-surface p-3">
          That did not work: {decodeURIComponent(error)}
        </p>
      )}

      <ul className="mt-8 grid gap-2">
        {(threads ?? []).map((t) => (
          <li key={t.id}>
            <Link
              href={`/community/t/${t.id}`}
              className="block rounded-lg border border-line bg-surface p-4 hover:border-ember"
            >
              <span className="font-medium">{t.title}</span>
              <span className="block mt-1 text-sm text-muted">
                last activity {new Date(t.last_post_at).toLocaleDateString("en-GB")}
                {t.is_locked && " · locked"}
              </span>
            </Link>
          </li>
        ))}
        {(threads ?? []).length === 0 && (
          <li className="text-muted">No threads yet. Start the first one.</li>
        )}
      </ul>

      {user ? (
        <section aria-labelledby="new-thread" className="mt-10">
          <h2 id="new-thread" className="text-xl font-bold">
            Start a thread
          </h2>
          <form action={createThread} className="mt-4 flex flex-col gap-3">
            <input type="hidden" name="space" value={space.slug} />
            <label htmlFor="title" className="font-medium">
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              minLength={3}
              maxLength={200}
              className="rounded-md border border-line bg-surface px-4 py-2"
            />
            <label htmlFor="body" className="font-medium">
              First post
            </label>
            <textarea
              id="body"
              name="body"
              required
              rows={5}
              maxLength={20000}
              className="rounded-md border border-line bg-surface px-4 py-2"
            />
            <button
              type="submit"
              className="self-start rounded-md bg-ember-deep text-white dark:text-background px-5 py-2.5 font-medium hover:opacity-90"
            >
              Post thread
            </button>
          </form>
        </section>
      ) : (
        <p className="mt-10 text-muted">
          <Link href="/auth/sign-in?next=/community" className="text-ember underline underline-offset-2">
            Sign in
          </Link>{" "}
          to start a thread. Reading needs no account.
        </p>
      )}
    </div>
  );
}
