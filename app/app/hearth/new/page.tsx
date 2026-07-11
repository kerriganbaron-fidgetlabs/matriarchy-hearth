import type { Metadata } from "next";
import { startSession } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Start a session" };

const FIELDS = [
  {
    id: "what",
    label: "What are you building?",
    hint: "In your own words. A sentence or a paragraph, whatever you have.",
    required: true,
  },
  {
    id: "who",
    label: "Who is it for?",
    hint: "The people you want to serve. Communities, customers, members.",
    required: true,
  },
  {
    id: "money",
    label: "Where does money come in?",
    hint: "How you imagine it paying for itself, even roughly. It is fine not to know yet.",
    required: false,
  },
  {
    id: "worries",
    label: "What worries you?",
    hint: "The thing that keeps nagging. Money, power, burnout, being taken advantage of.",
    required: false,
  },
];

export default async function NewSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold">Bring your idea</h1>
      <p className="mt-4 text-muted leading-relaxed">
        Act one of five. Answer in plain language. There are no wrong answers and no
        judges here. You can save and come back at any point.
      </p>
      {error && (
        <p role="alert" className="mt-4 rounded-md border border-ember bg-surface p-3">
          {error === "empty"
            ? "The first two questions need an answer before the circle can help."
            : `That did not work: ${decodeURIComponent(error)}`}
        </p>
      )}
      <form action={startSession} className="mt-8 flex flex-col gap-6">
        {FIELDS.map((f) => (
          <div key={f.id} className="flex flex-col gap-2">
            <label htmlFor={f.id} className="font-medium">
              {f.label}
              {!f.required && <span className="text-muted font-normal"> (optional)</span>}
            </label>
            <p id={`${f.id}-hint`} className="text-sm text-muted">
              {f.hint}
            </p>
            <textarea
              id={f.id}
              name={f.id}
              rows={3}
              required={f.required}
              aria-describedby={`${f.id}-hint`}
              className="rounded-md border border-line bg-surface px-4 py-3"
            />
          </div>
        ))}
        <button
          type="submit"
          className="self-start rounded-md bg-ember-deep text-white dark:text-background px-6 py-3 font-medium hover:opacity-90"
        >
          Save and begin
        </button>
      </form>
    </div>
  );
}
