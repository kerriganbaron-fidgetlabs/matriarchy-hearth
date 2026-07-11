import type { Metadata } from "next";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Community guidelines",
  description: "Short, trauma-informed guidelines and the published moderation policy.",
};

export default function GuidelinesPage() {
  return (
    <article className="max-w-3xl prose-hearth">
      <h1>Community guidelines</h1>
      <p>
        This community exists for founders from marginalized communities. Many of us
        arrive carrying harm from other rooms. These guidelines exist so this room is
        different.
      </p>

      <h2>What we do not host</h2>
      <p>
        Transphobia. Anti-Black racism. Ableism. Misogyny. Doxxing or publishing
        anyone&apos;s personal information. Harassment of any member. These are named
        specifically because vagueness protects the people causing harm, not the
        people receiving it.
      </p>

      <h2>What we practice</h2>
      <ul>
        <li>Assume care. Ask before advising. Consent applies to feedback too.</li>
        <li>Reclaimed language belongs to the people reclaiming it.</li>
        <li>Pseudonyms are welcome. Nobody owes this space their legal name or their story.</li>
        <li>Rest is normal. Slow replies are normal. Nobody owes constant availability.</li>
      </ul>

      <h2>How moderation works</h2>
      <p>
        Responses are graduated, and conversation comes first. The ladder, in order: a
        note from a steward, content hidden pending review, a cooldown or slow mode, a
        temporary silence, and, reserved and documented, a ban. Automated tools only
        ever hide content for human review. Only humans delete or sanction.
      </p>
      <p>
        Hiding is for content that likely breaks the guidelines. Banning is for
        patterns of harm after conversation has failed, or for severe harm where
        safety cannot wait.
      </p>

      <h2>Appeals</h2>
      <p>
        Every moderation decision can be appealed once, through one channel: email the
        steward circle from your account email. Appeals get a response within two
        weeks. Steward capacity is finite and steward burnout is a safety failure too,
        so the frequency is bounded: one appeal per decision.
      </p>

      <h2>Your data</h2>
      <p>
        Profiles are private by default. We collect no legal names and no addresses.
        Your sessions are yours: private, exportable, and deletable. Nothing you write
        here enters the public commons without anonymization, review, and your
        consent.
      </p>
    </article>
  );
}
