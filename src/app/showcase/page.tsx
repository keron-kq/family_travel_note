import type { Metadata } from "next";
import Link from "next/link";
import Timeline from "@/components/Timeline";
import TripJournalDownload from "@/components/TripJournalDownload";
import TripCard from "@/components/TripCard";
import { sampleTrips } from "@/lib/showcase-trips";

export const metadata: Metadata = {
  title: "旅行样本 · 家庭旅行日记",
  description: "浏览两段虚构的家庭旅行和按日期整理的旅途手记。",
};

export default function ShowcasePage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="mb-3 text-sm font-semibold tracking-widest text-film-brown">家庭旅行日记</p>
        <h1 className="font-serif text-4xl font-bold text-ink sm:text-5xl">两段旅途，五篇手记</h1>
        <p className="mt-4 max-w-lg leading-7 text-ink-light">
          从京都的红叶到洱海的冬日，打开一本旅行，沿时间线读下去。故事与人物为演示虚构。
        </p>
        {process.env.SHOWCASE_ONLY !== "true" && (
          <Link href="/login" className="btn-secondary mt-5">登录记录自己的旅行</Link>
        )}
      </header>
      <nav aria-label="旅行样本" className="mb-16 grid grid-cols-2 gap-3 sm:max-w-xl sm:gap-6">
        {sampleTrips.map((trip) => (
          <TripCard key={trip.id} {...trip} momentCount={trip.moments.length} href={`#${trip.id}`} />
        ))}
      </nav>
      <div className="space-y-16">
        {sampleTrips.map((trip) => (
          <section key={trip.id} id={trip.id} className="scroll-mt-8" aria-labelledby={`${trip.id}-title`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-3xl font-bold" id={`${trip.id}-title`}>{trip.title}</h2>
              <TripJournalDownload trip={trip} />
            </div>
            <p className="mb-8 leading-7 text-ink-light">{trip.description}</p>
            <Timeline moments={trip.moments} />
          </section>
        ))}
      </div>
    </main>
  );
}
