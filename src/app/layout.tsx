import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { getCurrentStudent } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileDock } from "@/components/mobile-dock";

const aspekta = localFont({
  src: [
    {
      path: "../../public/fonts/AspektaVF.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-aspekta",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: {
    default: "ASENS FUTA · Builder of the Week",
    template: "%s · ASENS FUTA",
  },
  description:
    "The official launchpad and showcase of ASENS, FUTA Chapter. Ship your build, claim the week.",
};

const themeScript = `(function(){try{var t=localStorage.getItem('asens-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);document.documentElement.classList.toggle('light',!d);document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){document.documentElement.classList.add('dark');}})();`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const student = await getCurrentStudent();
  const viewer = student
    ? {
        id: student.id,
        fullName: student.displayName?.trim() || student.fullName,
        matricNumber: student.matricNumber,
        isAdmin: student.isAdmin,
        avatarMediaId: student.avatarMediaId,
      }
    : null;

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${aspekta.variable} relative min-h-dvh overflow-x-clip font-sans`}
      >
        {/* Theme boot: runs synchronously before first paint to avoid a flash */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <div className="app-backdrop" aria-hidden />
        <div className="relative z-10 flex min-h-dvh flex-col">
          <SiteHeader viewer={viewer} />
          <main className="page-container flex-1 pb-6">{children}</main>
          <SiteFooter />
        </div>
        <MobileDock viewer={viewer} />
      </body>
    </html>
  );
}
