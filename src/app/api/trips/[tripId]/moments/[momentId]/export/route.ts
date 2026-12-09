import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { readFile } from "fs/promises";
import { resolvePhoto } from "@/lib/photo-storage";

export async function GET(
  _req: Request,
  { params }: { params: { tripId: string; momentId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const moment = await prisma.moment.findFirst({
    where: {
      id: params.momentId,
      tripId: params.tripId,
      trip: { userId: session.user.id },
    },
    include: {
      photos: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] },
      trip: { select: { title: true, city: true } },
    },
  });

  if (!moment) {
    return NextResponse.json({ error: "节点不存在" }, { status: 404 });
  }

  if (moment.photos.length === 0) {
    return NextResponse.json({ error: "该节点没有照片" }, { status: 400 });
  }

  const photosBase64: { data: string; caption: string }[] = [];
  const orderedPhotos = [...moment.photos];
  const coverIndex = orderedPhotos.findIndex((photo) => photo.id === moment.coverPhotoId);
  if (coverIndex > 0) orderedPhotos.unshift(...orderedPhotos.splice(coverIndex, 1));

  for (const photo of orderedPhotos) {
    const stored = resolvePhoto(photo.url, session.user.id);
    const buffer = stored && await readFile(stored.path).catch(() => null);
    if (!stored || !buffer) {
      return NextResponse.json(
        { error: "照片文件缺失，请在节点中移除缺失照片后再导出" },
        { status: 409 }
      );
    }
    const data = `data:${stored.mime};base64,${buffer.toString("base64")}`;
    photosBase64.push({ data, caption: photo.caption || "" });
  }

  const dateStr = new Date(moment.happenedAt).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const html = generateAlbumHTML({
    tripTitle: moment.trip.title,
    city: moment.trip.city,
    momentTitle: moment.title,
    location: moment.location || "",
    date: dateStr,
    content: moment.content || "",
    photos: photosBase64,
  });

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": "attachment; filename=album.html",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function escapeHtml(text: string) {
  const entities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return text.replace(/[&<>"']/g, (character) => entities[character]);
}

function generateAlbumHTML(data: {
  tripTitle: string;
  city: string;
  momentTitle: string;
  location: string;
  date: string;
  content: string;
  photos: { data: string; caption: string }[];
}) {
  const photoCards = data.photos
    .map(
      (photo, i) => `
      <div class="photo-frame" style="--delay: ${i * 0.15}s; --rotate: ${(i % 2 === 0 ? -1 : 1) * (1 + Math.random() * 2)}deg">
        <div class="film-strip-top">
          ${Array.from({ length: 8 }).map(() => '<div class="perf"></div>').join("")}
        </div>
        <div class="photo-inner">
          <img src="${photo.data}" alt="${escapeHtml(photo.caption)}" loading="lazy" />
        </div>
        <div class="film-strip-bottom">
          ${Array.from({ length: 8 }).map(() => '<div class="perf"></div>').join("")}
        </div>
        ${photo.caption ? `<div class="caption">${escapeHtml(photo.caption)}</div>` : ""}
        <div class="frame-number">${String(i + 1).padStart(2, "0")}</div>
      </div>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(data.momentTitle)} — 电子相册</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    font-family: 'Noto Serif SC', Georgia, serif;
    background: #1a1714;
    color: #f5ead9;
    min-height: 100vh;
    overflow-x: hidden;
  }

  /* 纸张纹理叠加 */
  body::before {
    content: '';
    position: fixed;
    inset: 0;
    opacity: 0.04;
    background-image: url("data:image/svg+xml,%3Csvg width='200' height='200' viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23noise)'/%3E%3C/svg%3E");
    pointer-events: none;
    z-index: 9999;
  }

  /* ── 封面 ── */
  .cover {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 4rem 2rem;
    position: relative;
    border-bottom: 1px solid rgba(245,234,217,0.1);
  }

  .cover::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 10%;
    right: 10%;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(245,234,217,0.15), transparent);
  }

  .film-border-h {
    display: flex;
    gap: 12px;
    justify-content: center;
    padding: 12px 0;
    opacity: 0.25;
  }

  .film-border-h .hole {
    width: 14px;
    height: 10px;
    border-radius: 3px;
    border: 1px solid rgba(245,234,217,0.5);
  }

  .cover-city {
    font-family: 'Caveat', cursive;
    font-size: 1.4rem;
    color: rgba(245,234,217,0.45);
    letter-spacing: 0.3em;
    text-transform: uppercase;
    margin-top: 2rem;
  }

  .cover-title {
    font-size: clamp(2.4rem, 6vw, 4.5rem);
    font-weight: 700;
    line-height: 1.2;
    margin: 0.8rem 0 1.2rem;
    background: linear-gradient(180deg, #f5ead9, #c8b99a);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .cover-trip {
    font-size: 0.95rem;
    color: rgba(245,234,217,0.4);
    letter-spacing: 0.15em;
  }

  .cover-date {
    font-family: 'Caveat', cursive;
    font-size: 1.1rem;
    color: rgba(245,234,217,0.35);
    margin-top: 1.5rem;
  }

  .cover-location {
    font-size: 0.85rem;
    color: rgba(245,234,217,0.3);
    margin-top: 0.5rem;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    justify-content: center;
  }

  .divider {
    width: 60px;
    height: 1px;
    background: rgba(245,234,217,0.2);
    margin: 2rem auto;
  }

  /* ── 日记区域 ── */
  .journal {
    max-width: 680px;
    margin: 0 auto;
    padding: 5rem 2rem;
    text-align: center;
  }

  .journal-content {
    font-size: 1.05rem;
    line-height: 2;
    color: rgba(245,234,217,0.65);
    font-style: italic;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    border-left: 2px solid rgba(245,234,217,0.1);
    padding-left: 1.5rem;
    text-align: left;
  }

  /* ── 照片区域 ── */
  .gallery {
    max-width: 1200px;
    margin: 0 auto;
    padding: 2rem;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 3rem;
    justify-items: center;
  }

  .photo-frame {
    position: relative;
    background: #2a2520;
    border: 1px solid rgba(245,234,217,0.08);
    border-radius: 4px;
    padding: 0;
    max-width: 400px;
    width: 100%;
    transform: rotate(var(--rotate, 0deg));
    transition: transform 0.4s ease, box-shadow 0.4s ease;
    box-shadow: 0 8px 32px rgba(0,0,0,0.4);
    animation: fadeUp 0.6s ease both;
    animation-delay: var(--delay, 0s);
  }

  .photo-frame:hover {
    transform: rotate(0deg) scale(1.02);
    box-shadow: 0 16px 48px rgba(0,0,0,0.5);
    z-index: 10;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: rotate(var(--rotate, 0deg)) translateY(30px); }
    to { opacity: 1; transform: rotate(var(--rotate, 0deg)) translateY(0); }
  }

  .film-strip-top, .film-strip-bottom {
    display: flex;
    justify-content: space-between;
    padding: 6px 12px;
    background: #1e1b17;
  }

  .perf {
    width: 10px;
    height: 7px;
    border-radius: 2px;
    background: #2a2520;
    border: 1px solid rgba(245,234,217,0.06);
  }

  .photo-inner {
    padding: 8px;
    background: #2a2520;
  }

  .photo-inner img {
    width: 100%;
    display: block;
    border-radius: 2px;
    filter: saturate(0.85) contrast(1.05);
    transition: filter 0.3s ease;
  }

  .photo-frame:hover .photo-inner img {
    filter: saturate(1) contrast(1);
  }

  .caption {
    padding: 10px 14px 8px;
    font-family: 'Caveat', cursive;
    font-size: 1rem;
    color: rgba(245,234,217,0.5);
    text-align: center;
    background: #2a2520;
  }

  .frame-number {
    position: absolute;
    bottom: 8px;
    right: 14px;
    font-family: 'Courier New', monospace;
    font-size: 0.65rem;
    color: rgba(245,234,217,0.15);
    letter-spacing: 0.1em;
  }

  /* ── 尾页 ── */
  .colophon {
    text-align: center;
    padding: 6rem 2rem;
    border-top: 1px solid rgba(245,234,217,0.06);
  }

  .colophon-logo {
    font-family: 'Caveat', cursive;
    font-size: 1.1rem;
    color: rgba(245,234,217,0.2);
    letter-spacing: 0.1em;
  }

  .colophon-count {
    font-size: 0.8rem;
    color: rgba(245,234,217,0.15);
    margin-top: 0.5rem;
  }

  /* ── 打印优化 ── */
  @media print {
    body { background: #fff; color: #1a1714; }
    body::before { display: none; }
    .cover { min-height: auto; page-break-after: always; }
    .cover-title { -webkit-text-fill-color: #1a1714; }
    .photo-frame { break-inside: avoid; box-shadow: none; border: 1px solid #ddd; }
    .film-strip-top, .film-strip-bottom { background: #f0ebe3; }
    .photo-inner img { filter: none; }
  }

  @media (max-width: 640px) {
    .gallery { grid-template-columns: 1fr; gap: 2rem; padding: 1rem; }
    .cover { padding: 3rem 1.5rem; }
    .journal { padding: 3rem 1.5rem; }
  }
</style>
</head>
<body>

  <!-- 封面 -->
  <section class="cover">
    <div class="film-border-h">
      ${Array.from({ length: 20 }).map(() => '<div class="hole"></div>').join("")}
    </div>

    <div class="cover-city">${escapeHtml(data.city)}</div>
    <h1 class="cover-title">${escapeHtml(data.momentTitle)}</h1>
    <div class="cover-trip">${escapeHtml(data.tripTitle)}</div>

    <div class="divider"></div>

    <div class="cover-date">${escapeHtml(data.date)}</div>
    ${data.location ? `<div class="cover-location"><span>📍</span> ${escapeHtml(data.location)}</div>` : ""}

    <div class="film-border-h" style="margin-top: 3rem;">
      ${Array.from({ length: 20 }).map(() => '<div class="hole"></div>').join("")}
    </div>
  </section>

  ${
    data.content
      ? `
  <!-- 日记 -->
  <section class="journal">
    <div class="journal-content">${escapeHtml(data.content)}</div>
  </section>
  `
      : ""
  }

  <!-- 照片集 -->
  <section class="gallery">
    ${photoCards}
  </section>

  <!-- 尾页 -->
  <section class="colophon">
    <div class="divider"></div>
    <div class="colophon-logo">家庭旅行日记</div>
    <div class="colophon-count">${data.photos.length} 张照片 · ${escapeHtml(data.date)}</div>
  </section>

</body>
</html>`;
}
