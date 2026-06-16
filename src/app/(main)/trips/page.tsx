import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import TripCard from "@/components/TripCard";
import EmptyState from "@/components/EmptyState";

export default async function TripsPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const trips = await prisma.trip.findMany({
    where: { userId },
    include: {
      _count: { select: { moments: true } },
    },
    orderBy: { startDate: "desc" },
  });

  const years = [...new Set(trips.map((t) => new Date(t.startDate).getFullYear()))].sort(
    (a, b) => b - a
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 页头 */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">我的旅行</h1>
          <p className="text-ink-light text-sm mt-1">
            共 {trips.length} 次旅行，走过 {new Set(trips.map((t) => t.city)).size} 座城市
          </p>
        </div>
        <Link href="/trips/new" className="btn-primary">
          + 新建旅行
        </Link>
      </div>

      {trips.length === 0 ? (
        <EmptyState
          title="还没有旅行记录"
          description="点击上方按钮，创建你的第一次旅行吧！记录去过的城市、旅途中的故事和照片。"
          actionLabel="创建旅行"
          actionHref="/trips/new"
        />
      ) : (
        <div className="space-y-10">
          {years.map((year) => {
            const yearTrips = trips.filter(
              (t) => new Date(t.startDate).getFullYear() === year
            );
            return (
              <section key={year}>
                <div className="flex items-center gap-4 mb-6">
                  <span className="font-hand text-3xl text-film-brown">
                    {year}
                  </span>
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs text-ink-light">
                    {yearTrips.length} 次旅行
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {yearTrips.map((trip) => (
                    <TripCard
                      key={trip.id}
                      id={trip.id}
                      title={trip.title}
                      city={trip.city}
                      country={trip.country}
                      startDate={trip.startDate}
                      endDate={trip.endDate}
                      coverImage={trip.coverImage}
                      momentCount={trip._count.moments}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
