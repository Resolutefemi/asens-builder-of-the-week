import Link from "next/link";
import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card/40">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-10 sm:px-6 md:flex-row md:justify-between">
        <div className="flex items-center gap-3">
          <LogoMark size={40} />
          <div className="leading-tight">
            <p className="text-sm font-bold">ASENS FUTA</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Association of Software Engineering Students · FUTA Chapter
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground" aria-label="Footer">
          <Link href="/" className="transition-colors hover:text-foreground">Launchpad</Link>
          <Link href="/archive" className="transition-colors hover:text-foreground">Archive</Link>
          <Link href="/submit" className="transition-colors hover:text-foreground">Submit a build</Link>
          <Link href="/verify" className="transition-colors hover:text-foreground">Verify student ID</Link>
        </nav>

        <p className="font-mono text-[11px] tracking-wide text-subtle">
          Built by the department, for the department.
        </p>
      </div>
    </footer>
  );
}
