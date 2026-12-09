# 家庭旅行日记

用旅行、时间线节点和相册整理家庭回忆。支持邮箱登录、图文记录、照片上传及节点相册 HTML 导出。

## 作品集演示

`/showcase` 可免登录访问，使用应用现有的旅行卡片和时间线呈现两段虚构旅程。公开演示可启用专用模式，首页跳转到展示页，业务页面、接口及上传文件路径返回 404。

```bash
npm ci
npm run build
npm run start
```

展示部署时，在构建与启动环境都设置 `SHOWCASE_ONLY=true`。例如在 PowerShell 中，安装依赖后执行：

```powershell
$env:SHOWCASE_ONLY = 'true'
npm run build
npm run start
```

打开 `http://localhost:3000`，首页将跳转到 `/showcase`。样本随应用打包，展示模式无需初始化业务数据库。演示页和登录后的旅行详情都可下载整段旅行的 UTF-8 文本手记，其中包含时间、地点和正文。节点照片可通过原有的 HTML 相册导出。

## 完整应用

使用 Node.js 22，复制 `.env.example` 为 `.env` 并填写随机 `AUTH_SECRET`。本地可以用 `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` 生成。

```bash
npm ci
npx prisma db push
npm run dev
```

访问 `http://localhost:3000` 并注册自己的账号。需要可操作的本地样本时，设置 `DEMO_SEED_PASSWORD` 为至少 12 字符的密码，再运行 `npm run db:seed`。示例账号为 `demo@family.travel`，重复运行会更新该账号密码，并保留已创建的样本。

部署完整应用时，使用单实例 Node.js 服务。配置 `AUTH_URL`、`AUTH_SECRET` 和 SQLite 连接，执行数据库初始化后运行 `npm run build` 和 `npm run start`。SQLite 数据库与 `data/uploads/` 都需持久化。可设置 `UPLOAD_DIR` 指向其他持久卷。新照片只有上传账号登录后才能读取。旧版 `public/uploads/` 文件仍由静态路径提供，升级时需保留旧目录供已有照片和相册读取。


在 Windows 上，如果 `prisma db push` 报 `Schema engine error`，可从同一份 Prisma schema 生成 SQL 来初始化**全新的数据库**。先让 `DATABASE_URL` 指向新库，再执行：

```bash
npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script --output prisma/init.local.sql
npx prisma db execute --schema prisma/schema.prisma --file prisma/init.local.sql
```

已有数据的库需保留原文件，升级时使用常规的 Prisma schema 更新流程。

## 技术栈

Next.js 14 App Router、React、TypeScript、Tailwind CSS、Auth.js、Prisma 和 SQLite。
