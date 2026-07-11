"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function SignInForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
    if (error) {
      setError(error.message);
      setStatus("error");
    } else {
      setStatus("sent");
    }
  }

  if (status === "sent") {
    return (
      <p role="status" className="mt-6 rounded-md border border-line bg-surface p-4">
        Check your email. Your sign-in link is on its way. It can take a minute to
        arrive.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
      <label htmlFor="email" className="font-medium">
        Email address
      </label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="rounded-md border border-line bg-surface px-4 py-3"
      />
      {error && (
        <p role="alert" className="text-ember-deep">
          Something went wrong: {error}. Please try again.
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="rounded-md bg-ember-deep text-white dark:text-background px-6 py-3 font-medium hover:opacity-90 disabled:opacity-50"
      >
        {status === "sending" ? "Sending your link" : "Send me a sign-in link"}
      </button>
    </form>
  );
}
