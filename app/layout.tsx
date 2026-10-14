import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AIGE 内容评审",
  description: "课程、推广内容与配音风格评审",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
