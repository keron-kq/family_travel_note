export const photoAccept = "image/jpeg,image/png,image/webp,image/gif";

export interface UploadedPhoto {
  id?: string;
  url: string;
  caption?: string | null;
}

export async function uploadPhoto(file: File, momentId?: string): Promise<UploadedPhoto> {
  const formData = new FormData();
  formData.append("file", file);
  if (momentId) formData.append("momentId", momentId);

  const res = await fetch("/api/upload", { method: "POST", body: formData });
  if (!res.ok) {
    const result = await res.json().catch(() => null);
    throw new Error(result?.error || "上传失败，请重试");
  }
  return res.json();
}

export async function uploadPhotos(files: FileList, momentId?: string) {
  const photos: UploadedPhoto[] = [];
  const failures: string[] = [];
  for (const file of Array.from(files)) {
    try {
      photos.push(await uploadPhoto(file, momentId));
    } catch (error) {
      const reason = error instanceof TypeError ? "网络连接失败，请重试" : (error as Error).message;
      failures.push(`${file.name}：${reason}`);
    }
  }
  return { photos, failures };
}
