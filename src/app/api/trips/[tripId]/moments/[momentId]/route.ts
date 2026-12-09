import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: { tripId: string; momentId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const moment = await prisma.moment.findFirst({
    where: {
      id: params.momentId,
      tripId: params.tripId,
      trip: { userId: session.user.id },
    },
    include: { photos: { orderBy: { sortOrder: "asc" } } },
  });

  if (!moment) {
    return NextResponse.json({ error: "节点不存在" }, { status: 404 });
  }

  return NextResponse.json(moment);
}

export async function PUT(
  req: Request,
  { params }: { params: { tripId: string; momentId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const existing = await prisma.moment.findFirst({
    where: {
      id: params.momentId,
      tripId: params.tripId,
      trip: { userId: session.user.id },
    },
  });
  if (!existing) {
    return NextResponse.json({ error: "节点不存在" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};

    if (body.title !== undefined) data.title = body.title;
    if (body.content !== undefined) data.content = body.content;
    if (body.location !== undefined) data.location = body.location;
    if (body.happenedAt !== undefined) data.happenedAt = new Date(body.happenedAt);

    if (body.coverPhotoId != null && typeof body.coverPhotoId !== "string") {
      return NextResponse.json({ error: "封面编号无效" }, { status: 400 });
    }
    const moment = await prisma.$transaction(async (tx) => {
      if (body.coverPhotoId !== undefined) {
        if (body.coverPhotoId !== null) {
          const cover = await tx.photo.findFirst({
            where: { id: body.coverPhotoId, momentId: existing.id },
            select: { id: true },
          });
          if (!cover) return null;
        }
        data.coverPhotoId = body.coverPhotoId;
      }
      return tx.moment.update({
        where: { id: existing.id },
        data,
        include: { photos: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } },
      });
    });
    if (!moment) {
      return NextResponse.json({ error: "封面照片必须属于当前节点" }, { status: 400 });
    }

    return NextResponse.json(moment);
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { tripId: string; momentId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const existing = await prisma.moment.findFirst({
    where: {
      id: params.momentId,
      tripId: params.tripId,
      trip: { userId: session.user.id },
    },
  });
  if (!existing) {
    return NextResponse.json({ error: "节点不存在" }, { status: 404 });
  }

  await prisma.moment.delete({ where: { id: params.momentId } });
  return NextResponse.json({ message: "已删除" });
}
