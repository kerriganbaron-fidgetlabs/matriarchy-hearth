import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getAllEntries,
  getEntry,
  getInboundRelations,
  STATUS_LABELS,
  STRATA,
} from "@/lib/commons";
import { Markdown } from "@/components/markdown";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllEntries().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = getEntry(slug);
  return { title: entry ? entry.title : "Not found" };
}

const REL_LABELS: Record<string, string> = {
  grounds: "Grounds",
  "grounded-in": "Grounded in",
  proves: "Proves",
  "proven-by": "Proven by",
  adapts: "Adapts",
  "contrasts-with": "Contrasts with",
  "tension-with": "In tension with",
  supersedes: "Supersedes",
  refines: "Refines",
};

export default async function EntryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = getEntry(slug);
  if (!entry) notFound();

  const stratum = STRATA.find((s) => s.n === entry.stratum)!;
  const outbound = (Object.entries(entry.relations) as [string, string[]][])
    .filter(([, slugs]) => slugs.length > 0)
    .flatMap(([kind, slugs]) =>
      slugs
        .map((s: string) => ({ kind, entry: getEntry(s) }))
        .filter((x): x is { kind: string; entry: NonNullable<ReturnType<typeof getEntry>> } => Boolean(x.entry))
    );
  const inbound = getInboundRelations(slug);

  return (
    <article className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/commons" className="underline underline-offset-2 hover:text-foreground">
          Commons
        </Link>{" "}
        / {stratum.name}
      </nav>
      <h1 className="mt-2 text-3xl font-bold">{entry.title}</h1>

      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm rounded-lg border border-line bg-surface p-4">
        <div>
          <dt className="font-semibold">Classification</dt>
          <dd>{STATUS_LABELS[entry.status]}</dd>
        </div>
        <div>
          <dt className="font-semibold">Stratum</dt>
          <dd>
            {entry.stratum} · {stratum.name}
          </dd>
        </div>
        {entry.fourLevelTags.length > 0 && (
          <div>
            <dt className="font-semibold">Levels</dt>
            <dd>{entry.fourLevelTags.join(", ")}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold">Confidence</dt>
          <dd>{entry.confidence}</dd>
        </div>
        <div>
          <dt className="font-semibold">Provenance</dt>
          <dd>
            {entry.provenance.producedBy}, {entry.provenance.date}
          </dd>
        </div>
      </dl>

      <div className="mt-6">
        <Markdown>{entry.body}</Markdown>
      </div>

      {(outbound.length > 0 || inbound.length > 0) && (
        <section aria-labelledby="relations-heading" className="mt-10">
          <h2 id="relations-heading" className="text-xl font-bold">
            Connections
          </h2>
          <p className="text-sm text-muted mt-1">
            A warehouse hands you a document. A deep source hands you a pattern that
            explains and proves itself.
          </p>
          <ul className="mt-4 grid gap-2">
            {outbound.map(({ kind, entry: rel }) => (
              <li key={`out-${kind}-${rel.slug}`}>
                <Link
                  href={`/commons/k/${rel.slug}`}
                  className="block rounded-md border border-line bg-surface px-4 py-2 hover:border-ember"
                >
                  <span className="text-sm text-muted">{REL_LABELS[kind] ?? kind}:</span>{" "}
                  {rel.title}
                </Link>
              </li>
            ))}
            {inbound.map(({ from, kind }) => (
              <li key={`in-${kind}-${from.slug}`}>
                <Link
                  href={`/commons/k/${from.slug}`}
                  className="block rounded-md border border-line bg-surface px-4 py-2 hover:border-ember"
                >
                  <span className="text-sm text-muted">
                    {REL_LABELS[kind] ?? kind} this:
                  </span>{" "}
                  {from.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-sm text-muted">
        Source: {entry.provenance.source}. This entry is part of the forkable commons,
        licensed to stay open.{" "}
        <a
          href={`https://github.com/kerriganbaron-fidgetlabs/matriarchy-hearth/blob/main/commons/kb/${stratum.dir}/${entry.slug}.md`}
          className="underline underline-offset-2 hover:text-foreground"
        >
          View or propose changes on GitHub
        </a>
        .
      </p>
    </article>
  );
}
