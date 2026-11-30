import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getCurrentStudent } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileDock } from "@/components/mobile-dock";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ASENS FUTA · Builder of the Week",
    template: "%s · ASENS FUTA",
  },
  description:
    "The official launchpad and showcase of ASENS, FUTA Chapter. Ship your build, claim the week.",
};

const themeScript = `(function(){try{var t=localStorage.getItem('asens-theme')||'dark';var d=t!=='light';document.documentElement.classList.toggle('dark',d);document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const student = await getCurrentStudent();
  const viewer = student
    ? {
        id: student.id,
        fullName: student.fullName,
        matricNumber: student.matricNumber,
        isAdmin: student.isAdmin,
        avatarMediaId: student.avatarMediaId,
      }
    : null;

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrains.variable} font-sans min-h-screen flex flex-col`}
      >
        {/* Theme boot: runs synchronously before first paint to avoid a flash */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* Liquid-glass lenses: fractal displacement used via backdrop-filter.
            #liquid-lens — strong refraction for .glass-strong and .dock rims.
            #liquid-lens-soft — gentle refraction for regular .glass surfaces. */}
        <svg aria-hidden focusable="false" className="absolute h-0 w-0">
          <filter id="liquid-lens" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.012"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="1.6" result="warp" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="warp"
              scale="42"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id="liquid-lens-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.012 0.016"
              numOctaves="2"
              seed="11"
              result="noise"
            />
            <feGaussianBlur in="noise" stdDeviation="1.2" result="warp" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="warp"
              scale="14"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
        <SiteHeader viewer={viewer} />
        <main className="flex-1 pb-24">{children}</main>
        <SiteFooter />
        <MobileDock viewer={viewer} />
      </body>
    </html>
  );
}
