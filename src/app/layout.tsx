import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Layernotes — Release notes for every audience",
  description: "Paste your technical changelog. Get instant, audience-perfect versions for developers, end users, and executives — in one click.",
  openGraph: {
    title: "Layernotes — Release notes for every audience",
    description: "Stop rewriting the same release notes for every stakeholder. One paste, three audiences.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
