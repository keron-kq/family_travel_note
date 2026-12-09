import path from "node:path";

export const photoTypes = {
  jpg: { mime: "image/jpeg", format: "jpeg" },
  png: { mime: "image/png", format: "png" },
  webp: { mime: "image/webp", format: "webp" },
  gif: { mime: "image/gif", format: "gif" },
} as const;

export function storedPhoto(filename: string, userId: string) {
  const match = /^[a-z0-9-]{1,80}\.(jpg|png|webp|gif)$/.exec(filename);
  if (!match || !/^[a-z0-9]{1,80}$/.test(userId)) return null;
  const root = process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");
  return {
    path: path.join(root, userId, filename),
    mime: photoTypes[match[1] as keyof typeof photoTypes].mime,
  };
}

export function resolvePhoto(url: string, userId: string) {
  const prefix = "/api/media/";
  if (url.startsWith(prefix)) return storedPhoto(url.slice(prefix.length), userId);

  const legacy = /^\/uploads\/([a-z0-9-]+\.(?:jpe?g|png|webp|gif))$/i.exec(url);
  if (!legacy) return null;
  const filename = legacy[1];
  const extension = filename.split(".").pop()?.toLowerCase().replace("jpeg", "jpg");
  return {
    path: path.join(process.cwd(), "public", "uploads", filename),
    mime: photoTypes[extension as keyof typeof photoTypes].mime,
  };
}
