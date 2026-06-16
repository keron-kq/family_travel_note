import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { momentSchema } from "@/lib/validations";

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
  });
  if (!trip) {
    return NextResponse.json({ error: "旅行不存在" }, { status: 404 });
  }

  const moments = await prisma.moment.findMany({
    where: { tripId: params.tripId },
    include: { photos: { orderBy: { sortOrder: "asc" } } },
    orderBy: { happenedAt: "asc" },
  });

  return NextResponse.json(moments);
}

export async function POST(
  req: Request,
  { params }: { params: { tripId: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const trip = await prisma.trip.findFirst({
    where: { id: params.tripId, userId: session.user.id },
  });
  if (!trip) {
    return NextResponse.json({ error: "旅行不存在" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = momentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const count = await prisma.moment.count({
      where: { tripId: params.tripId },
    });

    const moment = await prisma.moment.create({
      data: {
        title: parsed.data.title,
        content: parsed.data.content || null,
        location: parsed.data.location || null,
        happenedAt: new Date(parsed.data.happenedAt),
        sortOrder: count,
        tripId: params.tripId,
      },
    });

    return NextResponse.json(moment, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
