import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="zh-CN">
      <body className="font-sans min-h-screen">{children}</body>
    </html>
  );
}
