"use client";

import { useState, useRef } from "react";

export interface UploadedPhoto {
  id?: string;
  url: string;
  caption?: string | null;
}

interface PhotoUploadProps {
  momentId?: string;
  photos: UploadedPhoto[];
  onPhotosChange: (photos: UploadedPhoto[]) => void;
  coverPhotoId?: string | null;
  onCoverChange?: (photoId: string | null) => void;
  mode?: "create" | "edit";
}

export default function PhotoUpload({
  momentId,
  photos,
  onPhotosChange,
  coverPhotoId,
  onCoverChange,
  mode = "create",
}: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);

    const newPhotos: UploadedPhoto[] = [];

    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);
      if (momentId) formData.append("momentId", momentId);

      try {
        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (res.ok) {
          const data = await res.json();
          newPhotos.push({
            id: data.id,
            url: data.url,
            caption: data.caption || "",
          });
        }
      } catch {
        console.error("Upload failed for", file.name);
      }
    }

    onPhotosChange([...photos, ...newPhotos]);
    setUploading(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function removePhoto(index: number) {
    const photo = photos[index];

    if (mode === "edit" && photo.id) {
      setDeletingIds((prev) => new Set(prev).add(photo.id!));
      try {
        const res = await fetch(`/api/photos/${photo.id}`, { method: "DELETE" });
        if (!res.ok) return;
      } catch {
        return;
      } finally {
        setDeletingIds((prev) => {
          const next = new Set(prev);
          next.delete(photo.id!);
          return next;
        });
      }

      if (coverPhotoId === photo.id) {
        onCoverChange?.(null);
      }
    }

    const updated = photos.filter((_, i) => i !== index);
    onPhotosChange(updated);
  }

  function setCover(photoId: string) {
    const newCoverId = coverPhotoId === photoId ? null : photoId;
    onCoverChange?.(newCoverId);
  }

  const isCover = (photo: UploadedPhoto) => photo.id && coverPhotoId === photo.id;

  return (
    <div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {photos.map((photo, index) => {
          const deleting = photo.id ? deletingIds.has(photo.id) : false;

          return (
            <div
              key={photo.id || index}
              className={`relative group aspect-square ${deleting ? "opacity-40 pointer-events-none" : ""}`}
            >
              <img
                src={photo.url}
                alt={photo.caption || `照片 ${index + 1}`}
                className={`w-full h-full object-cover rounded-lg shadow-sm transition-all ${
                  isCover(photo)
                    ? "ring-3 ring-[#8B7355] border-[3px] border-white"
                    : "border-2 border-white"
                }`}
              />

              {isCover(photo) && (
                <span className="absolute top-1.5 left-1.5 bg-[#8B7355] text-white text-[10px] px-1.5 py-0.5 rounded-md font-medium shadow-sm">
                  封面
                </span>
              )}

              <div className="absolute inset-0 rounded-lg bg-black/0 group-hover:bg-black/30 transition-all" />

              <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {photo.id && onCoverChange && (
                  <button
                    type="button"
                    onClick={() => setCover(photo.id!)}
                    className={`w-6 h-6 rounded-full text-white text-[10px] flex items-center justify-center shadow-md transition-colors ${
                      isCover(photo) ? "bg-[#8B7355]" : "bg-black/50 hover:bg-[#8B7355]"
                    }`}
                    title={isCover(photo) ? "取消封面" : "设为封面"}
                  >
                    <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                    </svg>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  className="w-6 h-6 bg-red-500/80 hover:bg-red-600 text-white rounded-full text-xs flex items-center justify-center shadow-md transition-colors"
                  title="删除照片"
                >
                  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}

        {/* 上传按钮 */}
        <label
          className={`aspect-square rounded-lg border-2 border-dashed border-border 
                      flex flex-col items-center justify-center cursor-pointer
                      hover:border-film-brown hover:bg-film-brown/5 transition-all
                      ${uploading ? "opacity-50 pointer-events-none" : ""}`}
        >
          {uploading ? (
            <svg
              className="animate-spin h-6 w-6 text-film-brown"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <>
              <svg
                width="24"
                height="24"
                className="w-6 h-6 text-ink-light mb-1"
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
              <span className="text-xs text-ink-light">添加照片</span>
            </>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      </div>

      {photos.length > 0 && onCoverChange && (
        <p className="mt-3 text-xs text-ink-light/60">
          悬停照片后点击 ★ 可设为节点封面
        </p>
      )}
    </div>
  );
}
