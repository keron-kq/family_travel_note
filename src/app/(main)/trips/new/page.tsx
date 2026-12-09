"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { photoAccept, uploadPhoto } from "@/lib/photo-upload";

export default function NewTripPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    city: "",
    country: "",
    startDate: "",
    endDate: "",
  });

  function updateField(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setError("");
    setUploadingCover(true);
    try {
      setCoverUrl((await uploadPhoto(file)).url);
    } catch (error) {
      setError(error instanceof TypeError ? "网络连接失败，请重试" : (error as Error).message);
    } finally {
      input.value = "";
      setUploadingCover(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (uploadingCover) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          coverImage: coverUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "创建失败");
        return;
      }

      const trip = await res.json();
      router.push(`/trips/${trip.id}`);
    } catch {
      setError("创建失败，请重试");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* 面包屑 */}
      <div className="flex items-center gap-2 text-sm text-ink-light mb-8">
        <Link href="/trips" className="hover:text-ink transition-colors">
          我的旅行
        </Link>
        <span>/</span>
        <span className="text-ink">新建旅行</span>
      </div>

      <h1 className="font-serif text-3xl font-bold text-ink mb-2">
        新建旅行
      </h1>
      <p className="text-ink-light mb-8">
        记录一段新的旅程，从这里开始
      </p>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 封面上传 */}
        <div>
          <label className="label">旅行封面</label>
          <label className="block cursor-pointer">
            <div
              className={`relative w-full aspect-[21/9] rounded-xl overflow-hidden border-2 border-dashed 
                         transition-all ${
                           coverUrl
                             ? "border-transparent"
                             : "border-border hover:border-film-brown"
                         }`}
            >
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt="封面预览"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full bg-cream/50">
                  <svg
                    className="w-10 h-10 text-ink-light/40 mb-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={1.5}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 21h16.5A2.25 2.25 0 0022.5 18.75V5.25A2.25 2.25 0 0020.25 3H3.75A2.25 2.25 0 001.5 5.25v13.5A2.25 2.25 0 003.75 21z"
                    />
                  </svg>
                  <span className="text-sm text-ink-light">
                    点击上传旅行封面（可选）
                  </span>
                </div>
              )}
            </div>
            <input
              type="file"
              accept={photoAccept}
                  disabled={uploadingCover}
                  aria-label="上传旅行封面"
              onChange={handleCoverUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* 基本信息 */}
        <div className="card space-y-5">
          <div>
            <label htmlFor="title" className="label">
              旅行标题 *
            </label>
            <input
              id="title"
              type="text"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              className="input-field"
              placeholder="给这次旅行起个名字"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="city" className="label">
                目的地城市 *
              </label>
              <input
                id="city"
                type="text"
                value={form.city}
                onChange={(e) => updateField("city", e.target.value)}
                className="input-field"
                placeholder="如：京都"
                required
              />
            </div>
            <div>
              <label htmlFor="country" className="label">
                国家/地区
              </label>
              <input
                id="country"
                type="text"
                value={form.country}
                onChange={(e) => updateField("country", e.target.value)}
                className="input-field"
                placeholder="如：日本"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="startDate" className="label">
                出发日期 *
              </label>
              <input
                id="startDate"
                type="date"
                value={form.startDate}
                onChange={(e) => updateField("startDate", e.target.value)}
                className="input-field"
                required
              />
            </div>
            <div>
              <label htmlFor="endDate" className="label">
                返程日期
              </label>
              <input
                id="endDate"
                type="date"
                value={form.endDate}
                onChange={(e) => updateField("endDate", e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label">
              旅行简介
            </label>
            <textarea
              id="description"
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className="input-field min-h-[100px] resize-y"
              placeholder="简单描述这次旅行..."
              rows={3}
            />
          </div>
        </div>

        {error && (
          <div className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg">
            {error}
          </div>
        )}

        {/* 提交 */}
        <div className="flex items-center justify-end gap-3">
          <Link href="/trips" className="btn-secondary">
            取消
          </Link>
          <button
            type="submit"
            disabled={loading || uploadingCover}
            className="btn-primary disabled:opacity-50"
          >
            {loading ? "创建中..." : "创建旅行"}
          </button>
        </div>
      </form>
    </div>
  );
}
