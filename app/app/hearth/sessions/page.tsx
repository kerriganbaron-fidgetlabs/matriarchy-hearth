import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { deleteSession } from "../actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "My sessions" };

export default async function SessionsPage() {
  const supabase = await createClient();
  const { data: sessions } = await supabase
    .from("sessions")
    .select("id, title, status, current_act, created_at, updated_at")
    .order("updated_at", { ascending: false });

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold">My sessions</h1>
      <p className="mt-4 text-muted">
        Private to you. Deleting a session is real deletion, including the witness
        testimony it produced. It cannot be recovered.
      </p>
      <ul className="mt-8 grid gap-3">
        {(sessions ?? []).map((s) => (
          <li key={s.id} className="rounded-lg border border-line bg-surface p-4 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-48">
              <Link href={`/hearth/s/${s.id}`} className="font-medium hover:text-ember">
                {s.title}
              </Link>
              <p className="text-sm text-muted mt-0.5">
                {s.status === "completed" ? "Completed" : `Act ${s.current_act} of 5`} · started{" "}
                {new Date(s.created_at).toLocaleDateString("en-GB")}
              </p>
            </div>
            <form action={deleteSession}>
              <input type="hidden" name="session_id" value={s.id} />
              <button
                type="submit"
                className="rounded-md border border-line px-3 py-1.5 text-sm hover:border-ember"
              >
                Delete forever
              </button>
            </form>
          </li>
        ))}
        {(sessions ?? []).length === 0 && (
          <li className="text-muted">
            No sessions yet.{" "}
            <Link href="/hearth/new" className="text-ember underline underline-offset-2">
              Start one
            </Link>
            .
          </li>
        )}
      </ul>
    </div>
  );
}
