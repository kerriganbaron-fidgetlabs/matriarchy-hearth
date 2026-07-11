import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-2xl py-16">
      <h1 className="text-3xl font-bold">Not found</h1>
      <p className="mt-4 text-muted">
        This page does not exist, or it is not yours to see. Both are fine answers
        here.
      </p>
      <Link href="/" className="mt-6 inline-block text-ember underline underline-offset-2">
        Back to the Hearth
      </Link>
    </div>
  );
}
