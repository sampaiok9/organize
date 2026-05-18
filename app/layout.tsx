import type React from "react"
import type { Metadata } from "next"
import { IBM_Plex_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/react"
import "./globals.css"
import FakeNotifications from "@/components/fake-notifications"
import { LanguageProvider } from "@/lib/i18n/context"
import { AuthGuard } from "@/components/auth-guard"

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "APOLLO - Trading Platform",
  description: "Plataforma de trading avançada com integração de parceiros",
  generator: "v0.app",
  applicationName: "APOLLO",
  icons: {
    icon: "/icon.jpeg",
    apple: "/icon.jpeg",
    shortcut: "/icon.jpeg",
  },
  openGraph: {
    title: "APOLLO - Trading Platform",
    description: "Plataforma de trading avançada com integração de parceiros",
    siteName: "APOLLO",
    images: [
      {
        url: "/icon.jpeg",
        width: 800,
        height: 800,
        alt: "APOLLO",
      },
    ],
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "APOLLO - Trading Platform",
    description: "Plataforma de trading avançada com integração de parceiros",
    images: ["/icon.jpeg"],
  },
  appleWebApp: {
    title: "APOLLO",
    capable: true,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={ibmPlexSans.variable}>
      <body>
        <LanguageProvider>
          <AuthGuard>{children}</AuthGuard>
          <FakeNotifications />
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
