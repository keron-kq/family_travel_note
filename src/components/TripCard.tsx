import Link from "next/link";
import { formatDateRange } from "@/lib/utils";

interface TripCardProps {
  id: string;
  title: string;
  city: string;
  country?: string;
  startDate: string | Date;
  endDate?: string | Date | null;
  coverImage?: string | null;
  momentCount: number;
  href?: string;
}

export default function TripCard({
  id,
  title,
  city,
  country,
  startDate,
  endDate,
  coverImage,
  momentCount,
  href = `/trips/${id}`,
}: TripCardProps) {
  return (
    <Link href={href} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-film-brown">
      <div className="photo-card overflow-hidden">
        {/* 封面图 */}
        <div className="relative aspect-[4/3] bg-cream rounded overflow-hidden">
          {coverImage ? (
            <img
              src={coverImage}
              alt={title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-film-brown/20 to-film-warm/20">
              <span className="font-serif text-4xl text-film-brown/40">
                {city.charAt(0)}
              </span>
            </div>
          )}

          {/* 渐变遮罩 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        {/* 信息区 — 模拟照片底部手写注释 */}
        <div className="pt-3 pb-1 px-1">
          <h3 className="font-serif text-lg font-bold text-ink leading-tight mb-1 group-hover:text-film-brown transition-colors">
            {title}
          </h3>
          <div className="flex items-center justify-between">
            <p className="text-sm text-ink-light">
              {city}
              {country ? ` · ${country}` : ""}
            </p>
            <span className="text-xs text-ink-light/70 bg-cream px-2 py-0.5 rounded-full">
              {momentCount} 个节点
            </span>
          </div>
          <p className="font-hand text-sm text-film-brown/70 mt-1">
            {formatDateRange(startDate, endDate)}
          </p>
        </div>
      </div>
    </Link>
  );
}
