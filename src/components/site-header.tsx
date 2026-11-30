import Link from "next/link";
import { Archive } from "lucide-react";
import { LogoLockup } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { UserMenu } from "./user-menu";
import { VerifyModalTrigger } from "./verify-modal";

type ViewerProp = {
  id: string;
  fullName: string;
  matricNumber: string;
  isAdmin: boolean;
  avatarMediaId: string | null;
} | null;

export function SiteHeader({ viewer }: { viewer: ViewerProp }) {
  return (
    <header className="glass-bar sticky top-0 z-50">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <LogoLockup />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <Link
            href="/archive"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Archive className="h-4 w-4" /> Archive
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {viewer ? (
            <UserMenu viewer={viewer} />
          ) : (
            <VerifyModalTrigger
              shortLabel="Verify ID"
              className="whitespace-nowrap rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-85"
            />
          )}
        </div>
      </div>
    </header>
  );
}
