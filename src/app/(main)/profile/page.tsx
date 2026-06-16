import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await auth();
  const userId = session!.user!.id!;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      bio: true,
      image: true,
      createdAt: true,
    },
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

  const totalTrips = trips.length;
  const cities = [...new Set(trips.map((t) => t.city))];
  const totalMoments = trips.reduce((sum, t) => sum + t._count.moments, 0);
  const totalPhotos = trips.reduce(
    (sum, t) => sum + t.moments.reduce((s, m) => s + m._count.photos, 0),
    0
  );

  const joinDate = new Date(user!.createdAt).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
  });

  const stats = [
    { label: "到访城市", value: cities.length },
    { label: "旅行次数", value: totalTrips },
    { label: "旅途瞬间", value: totalMoments },
    { label: "珍藏照片", value: totalPhotos },
  ];

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      {/* 个人信息 — 相册封面卡片 */}
      <div className="relative mb-10">
        <div className="absolute inset-0 translate-x-2 translate-y-2 rotate-[0.8deg] rounded-[28px] border border-border/50 bg-[#f3eddf] shadow-sm" />

        <div className="relative overflow-hidden rounded-[28px] border border-[#e5dccd] bg-[#fffdf8] shadow-[0_18px_50px_rgba(86,70,47,0.08)]">
          {/* 胶片齿孔 */}
          <div className="flex justify-between border-b border-border/50 bg-[#f7f1e7] px-4 py-2">
            {Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="h-2.5 w-3 rounded-[3px] border border-[#dfd4c2] bg-[#fffdf8]" />
            ))}
          </div>

          <div className="px-8 py-8 sm:px-10 sm:py-10">
            <div className="flex items-start gap-6">
              {/* 头像 — 相片风格 */}
              <div className="shrink-0 rotate-[-3deg]">
                <div className="rounded-2xl border-[3px] border-white bg-white p-1 shadow-[0_8px_24px_rgba(86,70,47,0.12)]">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gradient-to-br from-[#e8dece] to-[#d8ccb6] flex items-center justify-center">
                    <span className="font-serif text-3xl sm:text-4xl font-bold text-[#8B7355]">
                      {user?.name?.charAt(0) || "U"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 个人信息 */}
              <div className="flex-1 pt-1">
                <p className="font-hand text-base text-film-warm/60">Traveler</p>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-0.5">
                  {user?.name || "旅行家"}
                </h1>
                <p className="text-sm text-ink-light mt-2">{user?.email}</p>

                {user?.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-ink-light italic border-l-2 border-[#e2d8c8] pl-3">
                    {user.bio}
                  </p>
                )}

                <div className="flex items-center gap-2 mt-4 text-xs text-ink-light/50">
                  <svg width="14" height="14" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                  加入于 {joinDate}
                </div>
              </div>
            </div>
          </div>

          {/* 统计数据 — 底部票据风格 */}
          <div className="border-t border-[#e5dccd] bg-[#f7f1e7]/70 px-8 py-6 sm:px-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl border border-[#e1d6c5] bg-white/60 px-4 py-3 text-center"
                >
                  <div className="font-serif text-2xl font-bold text-film-brown">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs tracking-wide text-ink-light">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 足迹城市 */}
      {cities.length > 0 && (
        <div className="relative mb-10">
          <div className="rounded-[24px] border border-[#e5dccd] bg-[#fffdf8] p-7 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="font-hand text-base text-[#6F7F5F]/60">Cities</p>
                <h3 className="font-serif text-xl font-bold text-ink mt-0.5">
                  足迹城市
                </h3>
              </div>
              <span className="text-sm text-ink-light/50">{cities.length} 座</span>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {cities.map((city, i) => (
                <span
                  key={city}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e2d8c8] bg-[#fbf7ef] px-4 py-2 text-sm text-ink transition-colors hover:bg-white hover:shadow-sm"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <svg width="14" height="14" className="w-3.5 h-3.5 text-[#6F7F5F]/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  {city}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 最近旅行速览 */}
      {trips.length > 0 && (
        <div className="rounded-[24px] border border-[#e5dccd] bg-[#fffdf8] p-7 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="font-hand text-base text-film-warm/60">Recent</p>
              <h3 className="font-serif text-xl font-bold text-ink mt-0.5">
                最近旅行
              </h3>
            </div>
            <Link
              href="/trips"
              className="text-sm text-film-brown hover:text-film-warm transition-colors"
            >
              查看全部 →
            </Link>
          </div>

          <div className="space-y-3">
            {trips.slice(0, 5).map((trip) => {
              const dateStr = new Date(trip.startDate).toLocaleDateString("zh-CN", {
                year: "numeric",
                month: "short",
              });
              return (
                <Link
                  key={trip.id}
                  href={`/trips/${trip.id}`}
                  className="flex items-center gap-4 rounded-2xl border border-[#e8e0d0]/70 bg-white/50 px-4 py-3.5 transition-all hover:bg-white hover:shadow-sm group"
                >
                  {/* 封面缩略图 */}
                  <div className="w-12 h-12 shrink-0 rounded-xl overflow-hidden border-2 border-white shadow-sm bg-[#f3eddf]">
                    {trip.coverImage ? (
                      <img
                        src={trip.coverImage}
                        alt={trip.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="font-serif text-lg text-film-brown/30">
                          {trip.city.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-sm font-bold text-ink truncate group-hover:text-film-brown transition-colors">
                      {trip.title}
                    </h4>
                    <p className="text-xs text-ink-light mt-0.5">
                      {trip.city} · {dateStr} · {trip._count.moments} 个节点
                    </p>
                  </div>

                  <svg width="16" height="16" className="w-4 h-4 text-ink-light/30 shrink-0 group-hover:text-film-brown/50 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
