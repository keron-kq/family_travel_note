import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { unlink } from "fs/promises";
import { resolvePhoto } from "@/lib/photo-storage";

export async function DELETE(
  _req: Request,
  { params }: { params: { photoId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const photo = await prisma.photo.findFirst({
    where: {
      id: params.photoId,
      moment: { trip: { userId: session.user.id } },
    },
  });

  if (!photo) {
    return NextResponse.json({ error: "照片不存在" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.moment.updateMany({
      where: { id: photo.momentId, coverPhotoId: photo.id },
      data: { coverPhotoId: null },
    }),
    prisma.photo.deleteMany({ where: { id: photo.id } }),
  ]);
  const stored = resolvePhoto(photo.url, session.user.id);
  if (stored) {
    await unlink(stored.path).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") console.error("Photo cleanup failed", error);
    });
  }

  return NextResponse.json({ message: "已删除" });
}
