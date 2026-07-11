import Link from "next/link";
import type { Metadata } from "next";
import { getGovernanceDocs } from "@/lib/commons";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Governance",
  description:
    "The Charter, rubric, memory contract, and infrastructure plan, rendered from the repository. The transparency surface.",
};

export default function GovernancePage() {
  const docs = getGovernanceDocs();
  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">Governance</h1>
      <p className="mt-4 text-muted leading-relaxed">
        These documents are the project. They are rendered directly from the public
        repository, so what you read here is what actually governs. Until the Handoff
        they are stewarded. After it, they belong to the membership to revise.
      </p>
      <ul className="mt-8 grid gap-3">
        {docs.map((d) => (
          <li key={d.slug}>
            <Link
              href={`/governance/${d.slug}`}
              className="block rounded-lg border border-line bg-surface p-4 hover:border-ember font-medium"
            >
              {d.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
