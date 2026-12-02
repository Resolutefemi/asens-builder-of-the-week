import Link from "next/link";

const LINKS = [
  { href: "/", label: "Leaderboard" },
  { href: "/builders", label: "Builders" },
  { href: "/github", label: "GitHub" },
  { href: "/archive", label: "Archive" },
  { href: "/submit", label: "Submit a build" },
  { href: "/verify", label: "Verify student ID" },
];

export function SiteFooter() {
  return (
    <footer className="page-container relative z-10 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-10">
      <nav
        className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
        aria-label="Footer"
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        Built by the department, for the department.
      </p>
      <p className="mt-2 text-center text-[11px] tabular-nums text-subtle">
        ASENS FUTA · Builder of the Week v1.0
      </p>
    </footer>
  );
}
