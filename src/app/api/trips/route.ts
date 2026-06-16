import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { tripSchema } from "@/lib/validations";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const trips = await prisma.trip.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { moments: true } },
      moments: {
        include: { _count: { select: { photos: true } } },
        orderBy: { happenedAt: "asc" },
      },
    },
    orderBy: { startDate: "desc" },
  });

  return NextResponse.json(trips);
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = tripSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { title, description, city, country, startDate, endDate } =
      parsed.data;

    const trip = await prisma.trip.create({
      data: {
        title,
        description: description || null,
        city,
        country: country || "",
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        coverImage: body.coverImage || null,
        userId: session.user.id,
      },
    });

    return NextResponse.json(trip, { status: 201 });
  } catch {
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
