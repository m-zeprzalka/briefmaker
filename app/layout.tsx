import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { cn } from "@/lib/utils"

// Self-hosted, cut to Latin with Polish diacritics: the build never reaches for the network.
const sans = localFont({
  src: "./fonts/InstrumentSans.woff2",
  weight: "400 700",
  variable: "--font-instrument-sans",
  display: "swap",
})

const serif = localFont({
  src: [
    {
      path: "./fonts/InstrumentSerif-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/InstrumentSerif-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
})

const mono = localFont({
  src: "./fonts/GeistMono.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Od pomysłu do strony · generator briefu i plików dla AI",
  description:
    "Kreator, który krok po kroku zamienia pomysł w komplet plików dla agenta AI: BRIEF.md, DESIGN.md, AGENTS.md i pierwszą wiadomość. Z podglądem strony na żywo.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0b0b0a" },
    { media: "(prefers-color-scheme: light)", color: "#eeece5" },
  ],
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="pl"
      suppressHydrationWarning
      className={cn(sans.variable, serif.variable, mono.variable, "font-sans")}
    >
      <body>
        <ThemeProvider>
          {children}
          <Toaster position="bottom-center" />
          <div className="grain" aria-hidden />
        </ThemeProvider>
      </body>
    </html>
  )
}
