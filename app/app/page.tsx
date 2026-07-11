import Link from "next/link";

export const dynamic = "force-static";

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-16 py-8">
      <section className="max-w-3xl">
        <h1 className="text-4xl sm:text-5xl font-bold leading-tight text-balance">
          Build a business that belongs to the people who build it.
        </h1>
        <p className="mt-6 text-lg text-muted leading-relaxed">
          Matriarchy Hearth is a knowledge commons and a working circle for founders
          from marginalized communities. Queer, BIPOC, women, disabled, AFAB founders.
          Bring your idea. Leave with a model grounded in real evidence of how
          collective businesses work, and an honest read on where yours is heading.
        </p>
        <p className="mt-4 text-lg text-muted leading-relaxed">
          No capital required. No jargon assumed. No pitch to survive.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/hearth"
            className="rounded-md bg-ember-deep text-white dark:text-background px-6 py-3 font-medium hover:opacity-90"
          >
            Bring your idea to the Hearth
          </Link>
          <Link
            href="/commons"
            className="rounded-md border border-line px-6 py-3 font-medium hover:border-ember"
          >
            Browse the commons
          </Link>
        </div>
      </section>

      <section aria-labelledby="how-it-works" className="grid sm:grid-cols-3 gap-6">
        <h2 id="how-it-works" className="sr-only">
          How a session works
        </h2>
        {[
          {
            title: "You bring your idea",
            body: "Warm, structured prompts in plain language. What are you building, who is it for, where does money come in, what worries you.",
          },
          {
            title: "The circle grounds it",
            body: "Your idea meets patterns and evidence from real matriarchal and cooperative structures. Others have built this shape. Here is how.",
          },
          {
            title: "You see the whole picture",
            body: "The extractive version, the collective version, and a synthesis, side by side, reasoning shown. Strengths first, always.",
          },
        ].map((c) => (
          <div key={c.title} className="rounded-lg border border-line bg-surface p-6">
            <h3 className="font-semibold text-lg">{c.title}</h3>
            <p className="mt-2 text-muted leading-relaxed">{c.body}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="commons-heading" className="max-w-3xl">
        <h2 id="commons-heading" className="text-2xl font-bold">
          A commons, not a platform
        </h2>
        <p className="mt-4 text-muted leading-relaxed">
          Everything the Hearth knows lives in plain text anyone can read, fork, and
          carry away. The knowledge is licensed to stay open. Extractive corporations
          cannot enclose it. Your sessions stay private and deletable, always. Only
          anonymized patterns ever enter the shared knowledge, through review and
          consent, never automatically.
        </p>
        <p className="mt-4 text-muted leading-relaxed">
          The steward is not the owner. Governance distributes to the membership as it
          grows. That is not a promise in a pitch deck. It is written into{" "}
          <Link href="/governance" className="text-ember underline underline-offset-2">
            the Charter
          </Link>{" "}
          you can read right now.
        </p>
      </section>
    </div>
  );
}
