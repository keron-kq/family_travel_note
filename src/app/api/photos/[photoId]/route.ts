import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { unlink } from "fs/promises";
import path from "path";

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

  try {
    const filePath = path.join(process.cwd(), "public", photo.url);
    await unlink(filePath).catch(() => {});
  } catch {}

  await prisma.photo.delete({ where: { id: params.photoId } });

  return NextResponse.json({ message: "已删除" });
}
