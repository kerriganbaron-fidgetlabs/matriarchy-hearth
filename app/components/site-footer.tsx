import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-line mt-12">
      <div className="max-w-5xl mx-auto px-4 py-8 text-sm text-muted flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <p>
          A forkable commons. The steward is not the owner.{" "}
          <Link href="/governance" className="underline underline-offset-2 hover:text-foreground">
            Read how it is governed
          </Link>
          .
        </p>
        <ul className="flex gap-4">
          <li>
            <Link href="/commons" className="hover:text-foreground underline underline-offset-2">
              Commons
            </Link>
          </li>
          <li>
            <Link href="/community/guidelines" className="hover:text-foreground underline underline-offset-2">
              Guidelines
            </Link>
          </li>
          <li>
            <a
              href="https://github.com/kerriganbaron-fidgetlabs/matriarchy-hearth"
              className="hover:text-foreground underline underline-offset-2"
            >
              Source and forks
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
