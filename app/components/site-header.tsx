import Link from "next/link";
import { getUser, supabaseConfigured } from "@/lib/supabase/server";

const NAV = [
  { href: "/hearth", label: "The Hearth" },
  { href: "/commons", label: "Commons" },
  { href: "/community", label: "Community" },
  { href: "/showcase", label: "Showcase" },
  { href: "/governance", label: "Governance" },
];

export async function SiteHeader() {
  const user = supabaseConfigured() ? await getUser() : null;

  return (
    <header className="border-b border-line bg-surface">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link href="/" className="font-bold text-lg text-ember-deep">
          Matriarchy Hearth
        </Link>
        <nav aria-label="Primary">
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="hover:text-ember underline-offset-4 hover:underline py-2 inline-block"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto text-sm">
          {user ? (
            <Link
              href="/account"
              className="hover:text-ember underline-offset-4 hover:underline py-2 inline-block"
            >
              Account
            </Link>
          ) : (
            <Link
              href="/auth/sign-in"
              className="rounded-md bg-ember-deep text-white dark:text-background px-3 py-2 hover:opacity-90 inline-block"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
