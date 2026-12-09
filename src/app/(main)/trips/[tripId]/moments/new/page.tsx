"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import PhotoUpload, { type UploadedPhoto } from "@/components/PhotoUpload";

export default function NewMomentPage() {
  const router = useRouter();
  const params = useParams();
  const tripId = params.tripId as string;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedMomentId, setSavedMomentId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [coverPhotoId, setCoverPhotoId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    location: "",
    happenedAt: "",
  });

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/trips/${tripId}/moments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "创建失败");
        return;
      }

      const moment = await res.json();
      setSavedMomentId(moment.id);
    } catch {
      setError("创建失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  async function handleDone() {
    setError("");
    setLoading(true);
    try {
      if (coverPhotoId && savedMomentId) {
        const response = await fetch(`/api/trips/${tripId}/moments/${savedMomentId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ coverPhotoId }),
        });
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          setError(body?.error || "保存封面失败，请重试");
          return;
        }
      }
      router.push(`/trips/${tripId}`);
      router.refresh();
    } catch {
      setError("保存封面失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-2 text-sm text-ink-light mb-8">
        <Link href="/trips" className="hover:text-ink transition-colors">
          我的旅行
        </Link>
        <span>/</span>
        <Link
          href={`/trips/${tripId}`}
          className="hover:text-ink transition-colors"
        >
          旅行详情
        </Link>
        <span>/</span>
        <span className="text-ink">添加节点</span>
      </div>

      <h1 className="font-serif text-3xl font-bold text-ink mb-2">
        添加旅行节点
      </h1>
      <p className="text-ink-light mb-8">
        记录旅途中的一个瞬间、一个地点、一段故事
      </p>

      {!savedMomentId ? (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="card space-y-5">
            <div>
              <label htmlFor="title" className="label">
                节点标题 *
              </label>
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                className="input-field"
                placeholder="如：伏见稻荷大社"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="happenedAt" className="label">
                  发生时间 *
                </label>
                <input
                  id="happenedAt"
                  type="datetime-local"
                  value={form.happenedAt}
                  onChange={(e) => updateField("happenedAt", e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label htmlFor="location" className="label">
                  地点
                </label>
                <input
                  id="location"
                  type="text"
                  value={form.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  className="input-field"
                  placeholder="地点名称"
                />
              </div>
            </div>

            <div>
              <label htmlFor="content" className="label">
                日记内容
              </label>
              <textarea
                id="content"
                value={form.content}
                onChange={(e) => updateField("content", e.target.value)}
                className="input-field min-h-[160px] resize-y"
                placeholder="写下这个时刻的故事..."
                rows={6}
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg">
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-3">
            <Link href={`/trips/${tripId}`} className="btn-secondary">
              取消
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50"
            >
              {loading ? "保存中..." : "保存并上传照片"}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-8">
          <div className="card">
            <div className="flex items-center gap-2 text-travel-green mb-4">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">节点已保存！现在可以上传照片</span>
            </div>

            {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
            <PhotoUpload
              momentId={savedMomentId}
              photos={photos}
              onPhotosChange={setPhotos}
              coverPhotoId={coverPhotoId}
              onCoverChange={setCoverPhotoId}
            />
          </div>

          <div className="flex justify-end">
            <button onClick={handleDone}
              disabled={loading} className="btn-primary">
              完成
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
