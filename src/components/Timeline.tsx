"use client";

import { useState } from "react";
import { uploadPhotos, photoAccept } from "@/lib/photo-upload";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Photo {
  id: string;
  url: string;
  caption?: string | null;
}

interface MomentData {
  id: string;
  title: string;
  content?: string | null;
  location?: string | null;
  happenedAt: string | Date;
  coverPhotoId?: string | null;
  photos: Photo[];
}

interface TimelineProps {
  moments: MomentData[];
  tripId?: string;
}

export default function Timeline({ moments, tripId }: TimelineProps) {
  const router = useRouter();
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  async function handleExport(momentId: string, momentTitle: string) {
    if (!tripId) return;
    setExportingId(momentId);
    setFeedback((current) => ({ ...current, [momentId]: "" }));
    try {
      const res = await fetch(`/api/trips/${tripId}/moments/${momentId}/export`);
      if (!res.ok) {
        const data = await res.json();
        setFeedback((current) => ({ ...current, [momentId]: data.error || "导出失败" }));
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${momentTitle}-album.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setFeedback((current) => ({ ...current, [momentId]: "导出失败，请重试" }));
    } finally {
      setExportingId(null);
    }
  }

  async function handleQuickUpload(momentId: string, files: FileList) {
    if (!tripId || uploadingId) return;
    setUploadingId(momentId);
    setFeedback((current) => ({ ...current, [momentId]: "" }));
    try {
      const result = await uploadPhotos(files, momentId);
      setFeedback((current) => ({
        ...current,
        [momentId]: [`已上传 ${result.photos.length} 张照片`, ...result.failures].join("\n"),
      }));
      if (result.photos.length) router.refresh();
    } finally {
      setUploadingId(null);
    }
  }

  if (moments.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="font-hand text-2xl text-ink-light/50 mb-4">
          还没有节点
        </div>
        {tripId && (
          <Link href={`/trips/${tripId}/moments/new`} className="btn-primary">
            + 添加第一个节点
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      {/* 时间线竖线 */}
      <div className="absolute left-6 top-0 bottom-0 w-px border-l-2 border-dashed border-border" />

      <div className="space-y-8">
        {moments.map((moment, index) => {
          const sortedPhotos = moment.coverPhotoId
            ? [
                ...moment.photos.filter((p) => p.id === moment.coverPhotoId),
                ...moment.photos.filter((p) => p.id !== moment.coverPhotoId),
              ]
            : moment.photos;

          const entry = (
            <>
              <div className="flex flex-wrap items-start gap-2 justify-between mb-2">
                <h3 className="font-serif text-lg font-bold text-ink group-hover:text-film-brown transition-colors">
                  {moment.title}
                </h3>
                {moment.location && (
                  <span className="flex items-center gap-1 text-xs text-ink-light bg-cream px-2 py-1 rounded-full shrink-0">
                    <svg width="12" height="12" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                    {moment.location}
                  </span>
                )}
                {feedback[moment.id] && (
                  <p role="status" className="mt-3 whitespace-pre-line break-words text-sm">{feedback[moment.id]}</p>
                )}
              </div>

              {moment.content && (
                <p className="text-ink-light text-sm leading-relaxed mb-3 line-clamp-3">
                  {moment.content}
                </p>
              )}

              {/* 照片网格 */}
              {sortedPhotos.length > 0 && (
                <div className="flex gap-2 mt-3">
                  {sortedPhotos.slice(0, 4).map((photo, pi) => (
                    <div
                      key={photo.id}
                      className={`relative aspect-square w-20 rounded-lg overflow-hidden bg-cream ${
                        pi === 0 && moment.coverPhotoId === photo.id
                          ? "ring-2 ring-[#8B7355]/40"
                          : ""
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption || ""}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {moment.photos.length > 4 && (
                    <div className="aspect-square w-20 rounded-lg bg-cream flex items-center justify-center text-sm text-ink-light">
                      +{moment.photos.length - 4}
                    </div>
                  )}
                </div>
              )}
            </>
          );

          return (
            <div
              key={moment.id}
              className="relative pl-12 sm:pl-16 animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* 时间节点圆点 */}
              <div className="absolute left-4 top-2 w-5 h-5 rounded-full bg-white border-2 border-film-brown shadow-sm z-10" />

              {/* 日期标签 */}
              <div className="font-hand text-sm text-film-brown mb-2">
                {formatDate(moment.happenedAt, "full")}
              </div>

              {/* 节点卡片 */}
              <div className="card hover:shadow-md transition-all duration-200 group">
                {tripId ? (
                  <Link href={`/trips/${tripId}/moments/${moment.id}/edit`}>{entry}</Link>
                ) : entry}

                {tripId && (
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border/40">
                    {/* 左侧：快捷上传 */}
                    <label
                      className={`flex items-center gap-1.5 text-xs cursor-pointer transition-colors ${
                        uploadingId === moment.id
                          ? "text-film-brown opacity-60 pointer-events-none"
                          : "text-ink-light/50 hover:text-film-brown"
                      }`}
                    >
                      <svg width="14" height="14" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z" />
                      </svg>
                      {uploadingId === moment.id ? "上传中..." : (
                        moment.photos.length > 0
                          ? `${moment.photos.length} 张照片 · 添加更多`
                          : "添加照片"
                      )}
                      <input
                        type="file"
                        accept={photoAccept}
                        disabled={uploadingId !== null}
                        aria-label={`为${moment.title}添加照片`}
                        multiple
                        className="sr-only"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            handleQuickUpload(moment.id, e.target.files);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
  
                    <div className="flex items-center gap-3">
                      {/* 导出按钮 */}
                      {moment.photos.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleExport(moment.id, moment.title)}
                          disabled={exportingId !== null}
                          className="flex items-center gap-1.5 text-xs text-ink-light/50 hover:text-film-brown transition-colors disabled:opacity-50"
                        >
                          <svg width="14" height="14" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                          </svg>
                          {exportingId === moment.id ? "导出中..." : "导出相册"}
                        </button>
                      )}
  
                      {/* 编辑链接 */}
                      <Link
                        href={`/trips/${tripId}/moments/${moment.id}/edit`}
                        className="flex items-center gap-1 text-xs text-ink-light/50 hover:text-film-brown transition-colors"
                      >
                        <svg width="14" height="14" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" />
                        </svg>
                        编辑
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
