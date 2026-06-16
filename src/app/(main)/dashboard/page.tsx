import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import TripCard from "@/components/TripCard";
import TravelTrajectory from "@/components/TravelTrajectory";
import EmptyState from "@/components/EmptyState";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true },
  });

  const trips = await prisma.trip.findMany({
    where: { userId },
    include: {
      _count: { select: { moments: true } },
      moments: {
        include: { _count: { select: { photos: true } } },
      },
    },
    orderBy: { startDate: "desc" },
  });

  const cities = new Set(trips.map((t) => t.city));
  const totalMoments = trips.reduce((sum, t) => sum + t._count.moments, 0);
  const totalPhotos = trips.reduce(
    (sum, t) =>
      sum + t.moments.reduce((s, m) => s + m._count.photos, 0),
    0
  );

  const trajectoryTrips = trips.map((t) => ({
    id: t.id,
    title: t.title,
    city: t.city,
    country: t.country,
    startDate: t.startDate.toISOString(),
    momentCount: t._count.moments,
    photoCount: t.moments.reduce((s, m) => s + m._count.photos, 0),
  }));

  const recentTrips = trips.slice(0, 4);

  return (
    <div className="space-y-10 animate-fade-in">
      {/* 欢迎区 — 简洁一行 */}
      <section className="flex items-end justify-between">
        <div>
          <p className="font-hand text-lg text-film-warm mb-0.5">Hello,</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            {user?.name || "旅行家"}
          </h1>
        </div>
        <Link href="/trips/new" className="btn-primary text-sm">
          + 新建旅行
        </Link>
      </section>

      {/* 旅行轨迹可视化 — 年度飞行报告风格 */}
      <section>
        <TravelTrajectory
          trips={trajectoryTrips}
          totalCities={cities.size}
          totalMoments={totalMoments}
          totalPhotos={totalPhotos}
        />
      </section>

      {/* 最近旅行 */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-serif text-2xl font-bold text-ink">
              最近旅行
            </h2>
            <p className="text-sm text-ink-light mt-1">
              每一段旅程，都值得被铭记
            </p>
          </div>
          {trips.length > 4 && (
            <Link href="/trips" className="btn-ghost text-sm">
              查看全部 →
            </Link>
          )}
        </div>

        {recentTrips.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentTrips.map((trip) => (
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
        ) : (
          <EmptyState
            title="还没有旅行记录"
            description="创建你的第一次旅行，开始记录家庭旅途中的美好瞬间吧！"
            actionLabel="开始第一次旅行"
            actionHref="/trips/new"
          />
        )}
      </section>

      {/* 悬浮新建按钮 */}
      <Link
        href="/trips/new"
        className="fixed bottom-8 right-8 w-14 h-14 bg-film-brown text-white rounded-full 
                   flex items-center justify-center shadow-lg shadow-film-brown/30
                   hover:bg-film-warm hover:shadow-xl hover:-translate-y-1 
                   transition-all duration-300 z-40"
        title="新建旅行"
      >
        <svg
          className="w-7 h-7"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.5v15m7.5-7.5h-15"
          />
        </svg>
      </Link>
    </div>
  );
}
