import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono'; // optional—for monospaced use
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

const geistSans = GeistSans;
const geistMono = GeistMono;

export const metadata: Metadata = {
  title: "XeroxShop Management System",
  description: "Complete xerox shop management solution with QR code integration",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${GeistSans.className} ${GeistMono?.className || ''}`}>
      <body className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="xerox-shop-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
