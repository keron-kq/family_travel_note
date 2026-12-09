import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatDateRange, daysBetween } from "@/lib/utils";
import TripJournalDownload from "@/components/TripJournalDownload";
import Timeline from "@/components/Timeline";
import TripActions from "./TripActions";

interface Props {
  params: { tripId: string };
}

export default async function TripDetailPage({ params }: Props) {
  const session = await auth();
  const userId = session!.user!.id!;

  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, userId },
    include: {
      moments: {
        include: { photos: { orderBy: { sortOrder: "asc" } } },
        orderBy: { happenedAt: "asc" },
      },
    },
  });

  if (!trip) notFound();

  const totalPhotos = trip.moments.reduce(
    (sum, m) => sum + m.photos.length,
    0
  );
  const days = trip.endDate
    ? daysBetween(trip.startDate, trip.endDate)
    : 1;

  const momentsData = trip.moments.map((m) => ({
    id: m.id,
    title: m.title,
    content: m.content,
    location: m.location,
    happenedAt: m.happenedAt.toISOString(),
    coverPhotoId: m.coverPhotoId,
    photos: m.photos.map((p) => ({
      id: p.id,
      url: p.url,
      caption: p.caption,
    })),
  }));

  return (
    <div className="animate-fade-in">
      {/* 面包屑 */}
      <div className="flex items-center gap-2 text-sm text-ink-light mb-6">
        <Link href="/trips" className="hover:text-ink transition-colors">
          我的旅行
        </Link>
        <span>/</span>
        <span className="text-ink">{trip.title}</span>
      </div>

      {/* 封面头图 */}
      <div className="relative rounded-2xl overflow-hidden mb-8">
        <div className="aspect-[21/9] bg-gradient-to-br from-film-brown/30 to-film-warm/20">
          {trip.coverImage ? (
            <img
              src={trip.coverImage}
              alt={trip.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-serif text-8xl text-film-brown/20">
                {trip.city.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* 渐变遮罩 + 信息 */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8">
          <div className="flex items-end justify-between">
            <div>
              <div className="font-hand text-lg text-white/70 mb-1">
                {trip.city}
                {trip.country ? ` · ${trip.country}` : ""}
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2">
                {trip.title}
              </h1>
              <p className="font-hand text-white/80">
                {formatDateRange(trip.startDate, trip.endDate)}
              </p>
            </div>
            <TripActions tripId={trip.id} />
          </div>
        </div>
      </div>

      {/* 统计条 */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        <div className="text-center p-4 card">
          <div className="font-serif text-2xl font-bold text-ink">{days}</div>
          <div className="text-xs text-ink-light">天</div>
        </div>
        <div className="text-center p-4 card">
          <div className="font-serif text-2xl font-bold text-ink">
            {trip.moments.length}
          </div>
          <div className="text-xs text-ink-light">个节点</div>
        </div>
        <div className="text-center p-4 card">
          <div className="font-serif text-2xl font-bold text-ink">
            {totalPhotos}
          </div>
          <div className="text-xs text-ink-light">张照片</div>
        </div>
      </div>

      {/* 旅行简介 */}
      {trip.description && (
        <div className="card mb-10">
          <p className="text-ink-light leading-relaxed italic">
            &ldquo;{trip.description}&rdquo;
          </p>
        </div>
      )}

      {/* 时间线 */}
      <section className="mb-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-ink">旅行时间线</h2>
          <div className="flex flex-wrap gap-2">
            <TripJournalDownload trip={{
              title: trip.title,
              city: trip.city,
              country: trip.country,
              description: trip.description,
              startDate: trip.startDate.toISOString(),
              endDate: trip.endDate?.toISOString(),
              moments: momentsData.map(({ title, location, content, happenedAt }) => ({
                title, location, content, happenedAt,
              })),
            }} />
            <Link href={`/trips/${trip.id}/moments/new`} className="btn-primary text-sm">
              + 添加节点
            </Link>
          </div>
        </div>

        <Timeline moments={momentsData} tripId={trip.id} />
      </section>
    </div>
  );
}
