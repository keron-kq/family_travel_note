"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface TripNode {
  id: string;
  title: string;
  city: string;
  country: string;
  startDate: string;
  momentCount: number;
  photoCount: number;
}

interface TravelTrajectoryProps {
  trips: TripNode[];
  totalCities: number;
  totalMoments: number;
  totalPhotos: number;
}

function getNodePositions(count: number, width: number, height: number) {
  if (count === 0) return [];
  if (count === 1) return [{ x: width / 2, y: height / 2 }];

  const positions: { x: number; y: number }[] = [];
  const padX = Math.max(70, Math.min(120, width * 0.12));
  const padY = 76;
  const usableW = width - padX * 2;

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const x = padX + t * usableW;
    const y =
      height * 0.5 +
      Math.sin(t * Math.PI * 1.35 + 0.6) * (height * 0.22);

    positions.push({
      x,
      y: Math.max(padY, Math.min(height - padY, y)),
    });
  }

  return positions;
}

function buildArcPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): string {
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
  const nx = -dy / dist;
  const ny = dx / dist;
  const lift = dist * 0.18;

  return `M ${x1} ${y1} Q ${midX + nx * lift} ${midY + ny * lift} ${x2} ${y2}`;
}

function formatMonth(date: string) {
  const d = new Date(date);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function TravelTrajectory({
  trips,
  totalCities,
  totalMoments,
  totalPhotos,
}: TravelTrajectoryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 900, height: 320 });
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    function measure() {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      setDimensions({ width: rect.width, height: 320 });
    }

    measure();
    window.addEventListener("resize", measure);
    const timer = window.setTimeout(() => setAnimated(true), 120);

    return () => {
      window.removeEventListener("resize", measure);
      window.clearTimeout(timer);
    };
  }, []);

  const sortedTrips = [...trips].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );
  const positions = getNodePositions(
    sortedTrips.length,
    dimensions.width,
    dimensions.height
  );

  const years = [
    ...new Set(sortedTrips.map((t) => new Date(t.startDate).getFullYear())),
  ].sort();
  const yearLabel =
    years.length === 0
      ? "Travel journal"
      : years.length === 1
        ? `${years[0]}`
        : `${years[0]} - ${years[years.length - 1]}`;

  if (trips.length === 0) {
    return (
      <div className="relative overflow-hidden rounded-[28px] border border-[#e4dbc9] bg-[#fffdf8] p-8 shadow-[0_16px_45px_rgba(86,70,47,0.08)]">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(#8B7355 1px, transparent 1px), linear-gradient(90deg, #8B7355 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative z-10 mx-auto max-w-md py-10 text-center">
          <p className="font-hand text-xl text-film-brown/50">
            Route map is waiting
          </p>
          <h3 className="mt-2 font-serif text-2xl font-bold text-ink">
            你的旅行轨迹将在这里慢慢展开
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-ink-light">
            创建第一次旅行后，城市会按时间连成一条轻轻飞过世界的路线。
          </p>
          <Link href="/trips/new" className="btn-primary mt-7">
            开始第一次旅行
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-[30px] border border-[#e2d8c8] bg-[#fffdf8] shadow-[0_18px_55px_rgba(86,70,47,0.08)]">
      {/* 纸张、地图和胶片语言 */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23noise)' opacity='0.45'/%3E%3C/svg%3E\")",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(#8B7355 1px, transparent 1px), linear-gradient(90deg, #8B7355 1px, transparent 1px)",
          backgroundSize: "46px 46px",
        }}
      />
      <div className="absolute left-0 top-0 bottom-0 hidden w-8 flex-col justify-between border-r border-[#e8dece] bg-[#f8f0e3] py-4 sm:flex">
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="mx-auto h-3 w-4 rounded-[3px] border border-[#dccfbb] bg-[#fffdf8]"
          />
        ))}
      </div>

      <div className="relative z-10 px-6 pt-6 sm:px-10 sm:pl-16">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-hand text-xl text-[#6F7F5F]/70">{yearLabel}</p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
              这一年的旅行足迹
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-light">
              按出发时间串起城市，让每一次抵达都像相册里的一枚小小标记。
            </p>
          </div>
          <Link
            href="/trips"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#dcd1bf] bg-white/70 px-4 py-2 text-sm text-film-brown shadow-sm transition-all hover:bg-white hover:shadow-md"
          >
            查看全部旅行
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
              />
            </svg>
          </Link>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative z-10 w-full px-2 sm:pl-10"
        style={{ height: 320 }}
      >
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <linearGradient id="softRoute" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9BA98C" stopOpacity="0.28" />
              <stop offset="45%" stopColor="#7E9BA6" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#8B7355" stopOpacity="0.3" />
            </linearGradient>
            <filter id="softPaperShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#6b5a43" floodOpacity="0.12" />
            </filter>
          </defs>

          {/* 淡淡的世界经纬线 */}
          {[0.18, 0.38, 0.58, 0.78].map((r) => (
            <path
              key={`lat-${r}`}
              d={`M 38 ${dimensions.height * r} C ${dimensions.width * 0.24} ${dimensions.height * (r - 0.07)} ${dimensions.width * 0.72} ${dimensions.height * (r + 0.06)} ${dimensions.width - 38} ${dimensions.height * r}`}
              fill="none"
              stroke="#8B7355"
              strokeOpacity="0.08"
              strokeWidth="1"
            />
          ))}

          {positions.map((pos, i) => {
            if (i === 0) return null;
            const prev = positions[i - 1];
            return (
              <path
                key={`route-${i}`}
                d={buildArcPath(prev.x, prev.y, pos.x, pos.y)}
                fill="none"
                stroke="url(#softRoute)"
                strokeWidth="2"
                strokeDasharray="7 7"
                strokeLinecap="round"
                className="transition-all duration-1000"
                style={{
                  opacity: animated ? 1 : 0,
                  transitionDelay: `${i * 220}ms`,
                }}
              />
            );
          })}

          {positions.map((pos, i) => {
            const trip = sortedTrips[i];
            const labelAbove = i % 2 === 0;

            return (
              <g
                key={trip.id}
                className="transition-all duration-700"
                style={{
                  opacity: animated ? 1 : 0,
                  transform: animated ? "translateY(0)" : "translateY(8px)",
                  transitionDelay: `${i * 150}ms`,
                }}
              >
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="17"
                  fill="#fffaf1"
                  stroke="#d9ccb8"
                  strokeWidth="1"
                  filter="url(#softPaperShadow)"
                />
                <circle cx={pos.x} cy={pos.y} r="6" fill="#6F7F5F" />
                <circle cx={pos.x} cy={pos.y} r="2.4" fill="#fffdf8" />

                <circle
                  cx={pos.x + 17}
                  cy={pos.y - 16}
                  r="10"
                  fill="#fffdf8"
                  stroke="#d9ccb8"
                  strokeWidth="1"
                />
                <text
                  x={pos.x + 17}
                  y={pos.y - 16}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="9"
                  fill="#8B7355"
                  fontWeight="600"
                >
                  {i + 1}
                </text>

                <text
                  x={pos.x}
                  y={labelAbove ? pos.y - 34 : pos.y + 40}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="700"
                  fill="#2D2A26"
                  fontFamily="var(--font-noto-serif)"
                >
                  {trip.city}
                </text>
                <text
                  x={pos.x}
                  y={labelAbove ? pos.y - 51 : pos.y + 57}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#8C8379"
                  fontFamily="var(--font-inter)"
                >
                  {formatMonth(trip.startDate)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="relative z-10 border-t border-[#e5dccd] bg-[#f7f1e7]/70 px-6 py-5 sm:px-10 sm:pl-16">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["到访城市", totalCities],
            ["旅行次数", trips.length],
            ["旅途瞬间", totalMoments],
            ["珍藏照片", totalPhotos],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-[#e1d6c5] bg-white/60 px-4 py-3"
            >
              <div className="font-serif text-2xl font-bold text-film-brown">
                {value}
              </div>
              <div className="mt-1 text-xs tracking-wide text-ink-light">
                {label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
