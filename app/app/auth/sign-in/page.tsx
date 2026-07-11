import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form";
import { supabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const configured = supabaseConfigured();

  return (
    <div className="max-w-md mx-auto py-8">
      <h1 className="text-3xl font-bold">Sign in</h1>
      <p className="mt-4 text-muted leading-relaxed">
        No passwords here. Enter your email and we send you a sign-in link. Pseudonyms
        are welcome. We never ask for a legal name.
      </p>
      {configured ? (
        <SignInForm next={next ?? "/hearth"} />
      ) : (
        <p className="mt-6 rounded-md border border-line bg-surface p-4 text-muted">
          Sign-in is not available yet on this instance. The community store has not
          been connected. Reading the commons needs no account.
        </p>
      )}
    </div>
  );
}
