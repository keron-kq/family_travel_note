# 家庭旅行日记

一个温馨的家庭旅行回忆记录 Web 应用。记录去过的城市、每次旅行、旅途中的节点故事、照片与日记。

## 技术栈

- **框架** Next.js 14 (App Router)
- **语言** TypeScript
- **样式** Tailwind CSS 3
- **数据库** SQLite（开发） / PostgreSQL（生产）
- **ORM** Prisma 5
- **认证** Auth.js (NextAuth v5) — 邮箱密码登录
- **图片存储** 本地 `public/uploads/`（MVP 阶段）

## 快速启动

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

项目根目录已有 `.env` 文件，默认配置如下（可直接使用）：

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="replace-with-a-random-secret-at-least-32-chars-long"
AUTH_URL="http://localhost:3000"
```

> 生产环境请替换 `AUTH_SECRET` 为一个真正的随机字符串。

### 3. 初始化数据库

```bash
npx prisma db push
```

### 4.（可选）填充演示数据

```bash
npx tsx prisma/seed.ts
```

执行后会创建一个演示账号和两条旅行记录：

| 邮箱 | 密码 |
|------|------|
| `demo@family.travel` | `password123` |

### 5. 启动开发服务器

```bash
npm run dev
```

打开浏览器访问 **http://localhost:3000**

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（默认端口 3000） |
| `npm run build` | 构建生产版本 |
| `npm run start` | 启动生产服务器 |
| `npx prisma db push` | 同步 Schema 到数据库 |
| `npx prisma studio` | 打开数据库可视化管理界面 |
| `npx tsx prisma/seed.ts` | 填充演示数据 |

## 常见问题

### 端口 3000 被占用

```bash
# Windows — 找到占用端口的进程并关闭
netstat -ano | findstr :3000
taskkill /PID <进程ID> /F

# 或者使用其他端口启动
npx next dev -p 3001
```

### 页面打不开 / 模块缓存错误

删除 `.next` 缓存目录后重启：

```bash
# Windows PowerShell
Remove-Item -Recurse -Force .next
npm run dev
```

## 项目结构

```
├── prisma/
│   ├── schema.prisma       # 数据模型
│   ├── seed.ts             # 演示数据
│   └── dev.db              # SQLite 数据库文件
├── src/
│   ├── app/                # Next.js App Router 页面
│   │   ├── (auth)/         # 登录 / 注册
│   │   ├── (main)/         # 登录后主页面
│   │   └── api/            # API 接口
│   ├── components/         # 通用 UI 组件
│   └── lib/                # 工具函数、认证、数据库
├── public/uploads/         # 用户上传的图片
├── tailwind.config.ts      # Tailwind 主题配置
└── middleware.ts            # 路由保护
```
