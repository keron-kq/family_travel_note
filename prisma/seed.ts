import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { sampleTrips } from "../src/lib/showcase-trips";

const prisma = new PrismaClient();

async function main() {
  const password = process.env.DEMO_SEED_PASSWORD;
  if (!password || password.length < 12) {
    throw new Error("DEMO_SEED_PASSWORD 至少需要 12 个字符");
  }

  const passwordHash = await hash(password, 12);
  await prisma.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email: "demo@family.travel" },
      update: { passwordHash },
      create: { name: "旅行示例", email: "demo@family.travel", passwordHash },
    });

    for (const sample of sampleTrips) {
      const { id, moments, startDate, endDate, ...trip } = sample;
      const tripId = `sample-${id}`;
      await tx.trip.upsert({
        where: { id: tripId },
        update: {},
        create: {
          ...trip,
          id: tripId,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          status: "PUBLISHED",
          userId: user.id,
          moments: {
            create: moments.map(({ id, photos, happenedAt, ...moment }, sortOrder) => ({
              ...moment,
              happenedAt: new Date(happenedAt),
              sortOrder,
            })),
          },
        },
      });
    }
  });
  console.log("示例账号 demo@family.travel 与两段样本已准备好");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
