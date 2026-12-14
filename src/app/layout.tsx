import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { FxPrefsSync } from "@/components/gamify/FxPrefsSync";
import { GamifyToaster } from "@/components/gamify/GamifyToaster";
import { DailyGoalCelebration } from "@/components/learn/DailyGoalCelebration";
import { InstallPrompt } from "@/components/InstallPrompt";
import { Header } from "@/components/shell/Header";
import { RouteTransition } from "@/components/shell/RouteTransition";
import { TabBar } from "@/components/shell/TabBar";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import { StoreProvider } from "@/store/provider";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const body = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SlangDaily",
  description: "Her gün gerçek İngilizce argo ve günlük konuşma ifadeleri.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  // Meta tags cannot use CSS variables, so these two values are raw hex mirroring --bg.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAF7" },
    { media: "(prefers-color-scheme: dark)", color: "#0E0E0E" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="tr"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <StoreProvider>
          <div className="mx-auto min-h-dvh w-full max-w-[560px] px-4 pb-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+16px)]">
            <Header />
            <RouteTransition>{children}</RouteTransition>
          </div>
          <InstallPrompt />
          <DailyGoalCelebration />
          <GamifyToaster />
          <FxPrefsSync />
          <TabBar />
        </StoreProvider>
      </body>
    </html>
  );
}
