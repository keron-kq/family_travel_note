import type { Metadata } from "next";
import { Inter, Noto_Serif_SC, Caveat } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSerifSC = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-noto-serif",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "家庭旅行日记 — 记录每一次出发",
  description: "一个温馨的家庭旅行回忆记录应用，记录去过的城市、旅行故事、照片与日记",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="zh-CN"
      className={`${inter.variable} ${notoSerifSC.variable} ${caveat.variable}`}
    >
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  );
}
