"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import PhotoUpload from "@/components/PhotoUpload";

interface Photo {
  id: string;
  url: string;
  caption?: string;
}

interface MomentData {
  id: string;
  title: string;
  content: string | null;
  location: string | null;
  happenedAt: string;
  coverPhotoId: string | null;
  photos: Photo[];
}

export default function EditMomentPage() {
  const router = useRouter();
  const params = useParams();
  const tripId = params.tripId as string;
  const momentId = params.momentId as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [coverPhotoId, setCoverPhotoId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    content: "",
    location: "",
    happenedAt: "",
  });

  const loadMoment = useCallback(async () => {
    try {
      const res = await fetch(`/api/trips/${tripId}/moments/${momentId}`);
      if (!res.ok) {
        setError("节点不存在");
        return;
      }
      const data: MomentData = await res.json();
      setForm({
        title: data.title,
        content: data.content || "",
        location: data.location || "",
        happenedAt: new Date(data.happenedAt).toISOString().slice(0, 16),
      });
      setPhotos(data.photos);
      setCoverPhotoId(data.coverPhotoId);
    } catch {
      setError("加载失败");
    } finally {
      setLoading(false);
    }
  }, [tripId, momentId]);

  useEffect(() => {
    loadMoment();
  }, [loadMoment]);

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const res = await fetch(`/api/trips/${tripId}/moments/${momentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, coverPhotoId }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "保存失败");
        return;
      }

      setSuccess("已保存");
      setTimeout(() => setSuccess(""), 2000);
    } catch {
      setError("保存失败，请重试");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("确定要删除这个节点吗？所有照片也会被删除。")) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/trips/${tripId}/moments/${momentId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.push(`/trips/${tripId}`);
        router.refresh();
      } else {
        setError("删除失败");
      }
    } catch {
      setError("删除失败");
    } finally {
      setDeleting(false);
    }
  }

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch(`/api/trips/${tripId}/moments/${momentId}/export`);
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "导出失败");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${form.title}-album.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setError("导出失败");
    } finally {
      setExporting(false);
    }
  }

  async function handleCoverChange(photoId: string | null) {
    setCoverPhotoId(photoId);

    try {
      await fetch(`/api/trips/${tripId}/moments/${momentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverPhotoId: photoId }),
      });
    } catch {}
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-20 text-center text-ink-light">
        <div className="animate-pulse font-serif text-lg">加载中...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* 面包屑 */}
      <div className="flex items-center gap-2 text-sm text-ink-light mb-8">
        <Link href="/trips" className="hover:text-ink transition-colors">
          我的旅行
        </Link>
        <span>/</span>
        <Link href={`/trips/${tripId}`} className="hover:text-ink transition-colors">
          旅行详情
        </Link>
        <span>/</span>
        <span className="text-ink">编辑节点</span>
      </div>

      <div className="flex items-start justify-between mb-2">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink">编辑旅行节点</h1>
          <p className="text-ink-light mt-1">修改节点信息、管理照片</p>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-sm text-red-400 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
        >
          {deleting ? "删除中..." : "删除节点"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 mt-8">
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

        {/* 照片管理 */}
        <div className="card">
          <h3 className="font-serif text-lg font-bold text-ink mb-1">照片管理</h3>
          <p className="text-xs text-ink-light mb-4">
            上传多张照片，悬停可删除或设为封面
          </p>
          <PhotoUpload
            momentId={momentId}
            photos={photos}
            onPhotosChange={setPhotos}
            coverPhotoId={coverPhotoId}
            onCoverChange={handleCoverChange}
            mode="edit"
          />
        </div>

        {error && (
          <div className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg">
            {error}
          </div>
        )}

        {success && (
          <div className="text-sm text-green-600 bg-green-50 px-4 py-2 rounded-lg">
            {success}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          {photos.length > 0 && (
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#e2d8c8] text-sm text-ink-light hover:text-film-brown hover:border-film-brown/40 transition-all disabled:opacity-50"
            >
              <svg width="16" height="16" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              {exporting ? "导出中..." : "导出相册"}
            </button>
          )}
          <Link href={`/trips/${tripId}`} className="btn-secondary">
            返回
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存修改"}
          </button>
        </div>
      </form>
    </div>
  );
}
