import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { photoTypes, storedPhoto } from "@/lib/photo-storage";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "未登录" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "请选择非空图片" }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "文件大小不能超过 10MB" }, { status: 400 });
  }

  const type = Object.entries(photoTypes).find(([, value]) => value.mime === file.type);
  if (!type) {
    return NextResponse.json({ error: "仅支持 JPG、PNG、WebP、GIF 格式" }, { status: 400 });
  }
  const [extension, { format }] = type;
  const rawMomentId = form?.get("momentId");
  const caption = form?.get("caption");
  if (rawMomentId != null && typeof rawMomentId !== "string") {
    return NextResponse.json({ error: "节点编号无效" }, { status: 400 });
  }
  const momentId = rawMomentId || null;
  const buffer = Buffer.from(await file.arrayBuffer());
  const metadata = await sharp(buffer, { limitInputPixels: 40_000_000 }).metadata().catch(() => null);
  if (metadata?.format !== format) {
    return NextResponse.json({ error: "图片损坏或内容与所选格式不符" }, { status: 400 });
  }

  const filename = `${randomUUID()}.${extension}`;
  const destination = storedPhoto(filename, userId);
  if (!destination) return NextResponse.json({ error: "无法保存图片" }, { status: 500 });
  const url = `/api/media/${filename}`;

  try {
    if (momentId) {
      const moment = await prisma.moment.findFirst({
        where: { id: momentId, trip: { userId } },
        select: { id: true },
      });
      if (!moment) return NextResponse.json({ error: "节点不存在" }, { status: 404 });
    }

    await mkdir(path.dirname(destination.path), { recursive: true });
    await writeFile(destination.path, buffer);
    if (!momentId) return NextResponse.json({ url }, { status: 201 });

    const photo = await prisma.$transaction(async (tx) => {
      const last = await tx.photo.findFirst({
        where: { momentId },
        orderBy: { sortOrder: "desc" },
        select: { sortOrder: true },
      });
      return tx.photo.create({
        data: {
          url,
          caption: typeof caption === "string" ? caption.trim() || null : null,
          sortOrder: (last?.sortOrder ?? -1) + 1,
          momentId,
        },
      });
    });
    return NextResponse.json(photo, { status: 201 });
  } catch (error) {
    await unlink(destination.path).catch(() => {});
    console.error("Photo upload failed", error);
    return NextResponse.json({ error: "上传失败，请重试" }, { status: 500 });
  }
}
