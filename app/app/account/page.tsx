import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient, getProfile } from "@/lib/supabase/server";
import { updateProfile, deleteAccount } from "./actions";
import { MfaSetup } from "./mfa-setup";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string; mfa?: string }>;
}) {
  const { error, saved, mfa } = await searchParams;
  const profile = await getProfile();
  if (!profile) redirect("/auth/sign-in?next=/account");

  const supabase = await createClient();
  const { data: factors } = await supabase.auth.mfa.listFactors();
  const enrolled = (factors?.totp ?? []).some((f) => f.status === "verified");

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold">Account</h1>

      {saved && (
        <p role="status" className="mt-4 rounded-md border border-moss bg-surface p-3">
          Saved.
        </p>
      )}
      {mfa === "required" && (
        <p role="alert" className="mt-4 rounded-md border border-ember bg-surface p-3">
          Moderation work needs your second factor. Verify below, then head back to
          the queue.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-md border border-ember bg-surface p-3">
          That did not work: {decodeURIComponent(error)}
        </p>
      )}

      <section aria-labelledby="profile-heading" className="mt-8">
        <h2 id="profile-heading" className="text-xl font-bold">
          Profile
        </h2>
        <p className="mt-1 text-sm text-muted">
          Private by default. Nothing here requires your legal name.
        </p>
        <form action={updateProfile} className="mt-4 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="handle" className="font-medium">
              Handle
            </label>
            <input
              id="handle"
              name="handle"
              defaultValue={profile.handle}
              pattern="[a-z0-9][a-z0-9_-]{2,29}"
              required
              className="rounded-md border border-line bg-surface px-3 py-2"
            />
            <p className="text-sm text-muted">Lowercase letters, numbers, dashes. 3 to 30 characters.</p>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="display_name" className="font-medium">
              Display name <span className="text-muted font-normal">(optional)</span>
            </label>
            <input
              id="display_name"
              name="display_name"
              defaultValue={profile.display_name ?? ""}
              className="rounded-md border border-line bg-surface px-3 py-2"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="pronouns" className="font-medium">
              Pronouns <span className="text-muted font-normal">(optional, always)</span>
            </label>
            <input
              id="pronouns"
              name="pronouns"
              defaultValue={profile.pronouns ?? ""}
              className="rounded-md border border-line bg-surface px-3 py-2"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="bio" className="font-medium">
              Bio <span className="text-muted font-normal">(optional)</span>
            </label>
            <textarea
              id="bio"
              name="bio"
              rows={3}
              defaultValue={profile.bio ?? ""}
              className="rounded-md border border-line bg-surface px-3 py-2"
            />
          </div>
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              name="is_discoverable"
              defaultChecked={profile.is_discoverable}
              className="mt-1"
            />
            <span>
              Make my profile discoverable to other members.
              <span className="block text-sm text-muted">
                Off by default. When off, only stewards and you can see your profile.
              </span>
            </span>
          </label>
          <button
            type="submit"
            className="self-start rounded-md bg-ember-deep text-white dark:text-background px-5 py-2.5 font-medium hover:opacity-90"
          >
            Save profile
          </button>
        </form>
      </section>

      <section aria-labelledby="mfa-heading" className="mt-10">
        <h2 id="mfa-heading" className="text-xl font-bold">
          Two-factor authentication
        </h2>
        <div className="mt-3">
          <MfaSetup enrolled={enrolled} />
        </div>
      </section>

      <section aria-labelledby="data-heading" className="mt-10">
        <h2 id="data-heading" className="text-xl font-bold">
          Your data
        </h2>
        <p className="mt-1 text-sm text-muted">
          Everything you own here, downloadable as JSON: profile, sessions, posts,
          offers.
        </p>
        <a
          href="/account/export"
          className="mt-3 inline-block rounded-md border border-line px-4 py-2 hover:border-ember"
        >
          Download my data
        </a>
      </section>

      <section aria-labelledby="delete-heading" className="mt-10 rounded-lg border-2 border-ember p-4">
        <h2 id="delete-heading" className="text-xl font-bold">
          Delete account
        </h2>
        <p className="mt-1 text-sm text-muted leading-relaxed">
          Real deletion, immediately: your profile, sessions, witness testimony,
          posts, reactions, and offers. This is possible precisely because your
          personal data never enters the public commons. It cannot be undone.
        </p>
        <form action={deleteAccount} className="mt-3 flex flex-col gap-2">
          <label htmlFor="confirmation" className="font-medium">
            Type <span className="font-mono">delete my account</span> to confirm
          </label>
          <input
            id="confirmation"
            name="confirmation"
            required
            autoComplete="off"
            className="rounded-md border border-line bg-surface px-3 py-2 max-w-xs"
          />
          <button
            type="submit"
            className="self-start rounded-md bg-ember-deep text-white dark:text-background px-4 py-2 hover:opacity-90"
          >
            Delete my account forever
          </button>
        </form>
      </section>

      <form action="/auth/sign-out" method="post" className="mt-10">
        <button type="submit" className="rounded-md border border-line px-4 py-2 hover:border-ember">
          Sign out
        </button>
      </form>
    </div>
  );
}
