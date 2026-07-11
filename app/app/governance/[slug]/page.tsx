import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getGovernanceDoc, getGovernanceDocs } from "@/lib/commons";
import { Markdown } from "@/components/markdown";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getGovernanceDocs().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getGovernanceDoc(slug);
  return { title: doc ? doc.title : "Not found" };
}

export default async function GovernanceDocPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getGovernanceDoc(slug);
  if (!doc) notFound();

  return (
    <article className="max-w-3xl">
      <nav aria-label="Breadcrumb" className="text-sm text-muted mb-4">
        <Link href="/governance" className="underline underline-offset-2 hover:text-foreground">
          Governance
        </Link>{" "}
        / {doc.title}
      </nav>
      <Markdown>{doc.body}</Markdown>
    </article>
  );
}
