import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TabNews · Under Construction",
  description:
    "We’re rebuilding TabNews right now. It’s a place on the internet for people who work in tech and want content they can put to use.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
