import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: { tripId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, userId: session.user.id },
    include: {
      moments: {
        include: { photos: { orderBy: { sortOrder: "asc" } } },
        orderBy: { happenedAt: "asc" },
      },
    },
  });

  if (!trip) {
    return NextResponse.json({ error: "旅行不存在" }, { status: 404 });
  }

  return NextResponse.json(trip);
}

export async function PUT(
  req: Request,
  { params }: { params: { tripId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const existing = await prisma.trip.findFirst({
    where: { id: params.tripId, userId: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "旅行不存在" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const trip = await prisma.trip.update({
      where: { id: params.tripId },
      data: {
        title: body.title ?? existing.title,
        description: body.description ?? existing.description,
        city: body.city ?? existing.city,
        country: body.country ?? existing.country,
        startDate: body.startDate ? new Date(body.startDate) : existing.startDate,
        endDate: body.endDate ? new Date(body.endDate) : existing.endDate,
        coverImage: body.coverImage ?? existing.coverImage,
        status: body.status ?? existing.status,
      },
    });

    return NextResponse.json(trip);
  } catch {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: { tripId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const existing = await prisma.trip.findFirst({
    where: { id: params.tripId, userId: session.user.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "旅行不存在" }, { status: 404 });
  }

  await prisma.trip.delete({ where: { id: params.tripId } });
  return NextResponse.json({ message: "已删除" });
}
