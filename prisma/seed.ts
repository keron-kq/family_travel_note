import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@family.travel" },
    update: {},
    create: {
      name: "旅行家小明",
      email: "demo@family.travel",
      passwordHash,
      bio: "喜欢带着家人去看世界",
    },
  });

  const trip1 = await prisma.trip.create({
    data: {
      title: "京都红叶之旅",
      description: "深秋时节，全家一起去京都赏红叶。古寺、小巷、抹茶，每一帧都是电影。",
      city: "京都",
      country: "日本",
      startDate: new Date("2024-11-15"),
      endDate: new Date("2024-11-20"),
      status: "PUBLISHED",
      userId: user.id,
      moments: {
        create: [
          {
            title: "伏见稻荷大社",
            content: "清晨的千鸟居，阳光透过朱红色的鸟居洒下来，像走进了另一个世界。",
            location: "伏见稻荷大社",
            happenedAt: new Date("2024-11-16T08:00:00"),
            sortOrder: 0,
          },
          {
            title: "岚山竹林",
            content: "走在竹林小径里，风吹过竹叶沙沙作响，孩子们在前面跑着笑着。",
            location: "嵯峨野竹林",
            happenedAt: new Date("2024-11-17T10:00:00"),
            sortOrder: 1,
          },
          {
            title: "清水寺日落",
            content: "站在清水舞台上看夕阳把整座城市染成金色，红叶如火。这大概就是旅行的意义。",
            location: "清水寺",
            happenedAt: new Date("2024-11-18T16:30:00"),
            sortOrder: 2,
          },
        ],
      },
    },
  });

  const trip2 = await prisma.trip.create({
    data: {
      title: "大理的风花雪月",
      description: "苍山洱海边，慢下来的家庭时光。",
      city: "大理",
      country: "中国",
      startDate: new Date("2025-02-01"),
      endDate: new Date("2025-02-06"),
      status: "PUBLISHED",
      userId: user.id,
      moments: {
        create: [
          {
            title: "洱海骑行",
            content: "沿着洱海边的公路骑自行车，风从耳边吹过，水天一色。",
            location: "洱海环海路",
            happenedAt: new Date("2025-02-02T09:00:00"),
            sortOrder: 0,
          },
          {
            title: "古城夜市",
            content: "晚上在大理古城逛夜市，烤饵块、鲜花饼，满满的烟火气。",
            location: "大理古城",
            happenedAt: new Date("2025-02-03T19:00:00"),
            sortOrder: 1,
          },
        ],
      },
    },
  });

  console.log(`Seeded user: ${user.email}`);
  console.log(`Seeded trips: ${trip1.title}, ${trip2.title}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
