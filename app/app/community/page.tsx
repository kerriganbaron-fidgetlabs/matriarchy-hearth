import Link from "next/link";
import type { Metadata } from "next";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Community",
  description: "Spaces for founders to ask, guide, and discuss. Open to read.",
};

// Dynamic SSR, deliberately. Moderation removals must be instant; no stale cache
// may re-serve harmful content (Infrastructure Plan, Section 2).
export const dynamic = "force-dynamic";

export default async function CommunityPage() {
  if (!supabaseConfigured()) {
    return (
      <div className="max-w-3xl">
        <h1 className="text-3xl font-bold">Community</h1>
        <p className="mt-4 text-muted">
          The community space opens with the Service Door. This instance has not
          connected its community store yet.
        </p>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: spaces } = await supabase
    .from("spaces")
    .select("slug, name, description, is_private")
    .order("name");

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Community</h1>
      <p className="mt-4 text-muted leading-relaxed">
        Reading is open to everyone. Posting takes an account, and trust grows with
        participation. Please read the{" "}
        <Link href="/community/guidelines" className="text-ember underline underline-offset-2">
          community guidelines
        </Link>{" "}
        before your first post. There are no private messages here, by design.
      </p>

      <ul className="mt-8 grid gap-3">
        {(spaces ?? []).map((s) => (
          <li key={s.slug}>
            <Link
              href={`/community/${s.slug}`}
              className="block rounded-lg border border-line bg-surface p-4 hover:border-ember"
            >
              <span className="font-medium">
                {s.name}
                {s.is_private && (
                  <span className="ml-2 text-xs rounded-full border border-line px-2 py-0.5 text-muted">
                    invite-only
                  </span>
                )}
              </span>
              {s.description && <span className="block mt-1 text-sm text-muted">{s.description}</span>}
            </Link>
          </li>
        ))}
        {(spaces ?? []).length === 0 && (
          <li className="text-muted">No spaces yet. The stewards are setting up.</li>
        )}
      </ul>
    </div>
  );
}
