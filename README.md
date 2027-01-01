# Notabase

[Notabase](https://notabase.io) 是一个面向网状思考的个人知识库。你可以把笔记互相链接，像浏览网页一样在笔记之间跳转。

本仓库支持一键部署到 **Vercel**、**Netlify** 和 **Cloudflare**。部署时用环境变量预设管理员用户名和密码，首次启动会自动创建该管理员。

![demo](https://user-images.githubusercontent.com/4218237/135161184-88b3afa8-3f64-46c2-82e8-d0a22d285642.gif)

## 功能

- 用页面堆叠浏览笔记
- 所见即所得编辑器，支持 Markdown
- 链接、反向链接、标签和嵌套笔记
- 可安装为 PWA，支持离线查看
- 笔记同步到云端，可在任意设备访问
- 图谱视图、全文搜索、导入和导出

## 一键部署

先准备一个 [Supabase](https://supabase.com) 项目，再点下面的按钮。部署时需要填写环境变量。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNoctuG%2Fnotabase&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_KEY,SUPABASE_SERVICE_KEY,SUPABASE_DB_URL,ADMIN_USERNAME,ADMIN_PASSWORD,NEXT_PUBLIC_BASE_URL&envDefaults=%7B%22ADMIN_USERNAME%22%3A%22admin%22%7D&envDescription=%E5%A1%AB%E5%86%99%20Supabase%20%E5%AF%86%E9%92%A5%E3%80%81%E6%95%B0%E6%8D%AE%E5%BA%93%E8%BF%9E%E6%8E%A5%E4%B8%B2%EF%BC%8C%E4%BB%A5%E5%8F%8A%E7%AE%A1%E7%90%86%E5%91%98%E7%94%A8%E6%88%B7%E5%90%8D%E5%92%8C%E5%AF%86%E7%A0%81%E3%80%82&envLink=https%3A%2F%2Fgithub.com%2FNoctuG%2Fnotabase%23%E7%8E%AF%E5%A2%83%E5%8F%98%E9%87%8F)

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/NoctuG/notabase)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/NoctuG/notabase)

### 1. 创建 Supabase 项目

1. 打开 [Supabase Dashboard](https://supabase.com/dashboard)，新建项目。
2. 在 **Project Settings → API** 复制：
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` `public` key → `NEXT_PUBLIC_SUPABASE_KEY`
   - `service_role` key → `SUPABASE_SERVICE_KEY`
3. 在 **Project Settings → Database** 复制连接字符串 → `SUPABASE_DB_URL`。优先用 Session pooler 的 URI。
4. 在 **Authentication → Providers → Email** 中，自托管建议关闭公开注册。管理员账号由环境变量创建，不依赖邮件确认。

如果数据库是空的，首次构建会自动执行 `scripts/schema.sql` 和 `scripts/storage-setup.sql`。如果表已经存在，则只应用尚未执行的迁移。

### 2. 填写环境变量

| 变量                       | 必填 | 说明                                                            |
| -------------------------- | ---- | --------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL` | 是   | Supabase 项目 URL                                               |
| `NEXT_PUBLIC_SUPABASE_KEY` | 是   | Supabase anon public key                                        |
| `SUPABASE_SERVICE_KEY`     | 是   | Supabase service role key，只放在服务端                         |
| `SUPABASE_DB_URL`          | 是   | Postgres 连接字符串，用于首次建表和后续迁移                     |
| `ADMIN_USERNAME`           | 是   | 管理员用户名。不含 `@` 时，会存成 `<username>@notabase.local`   |
| `ADMIN_PASSWORD`           | 是   | 管理员密码，至少 6 位                                           |
| `NEXT_PUBLIC_BASE_URL`     | 建议 | 站点公开地址，例如 `https://your-site.vercel.app`。用于登录回跳 |

`ADMIN_USERNAME` 和 `ADMIN_PASSWORD` 必须同时设置。设置后：

- 应用会创建该管理员，并开通 Pro，避免笔记数量上限
- 公开注册关闭，登录页改为用户名 + 密码
- 修改密码：更新 `ADMIN_PASSWORD` 后重新部署

Stripe、PostHog、邮件列表相关变量是可选的，自托管可以不填。

### Vercel

点上方 **Deploy with Vercel**，或在 Vercel 导入本仓库。构建命令是 `npm run build`。设置了 `SUPABASE_DB_URL` 时，构建前会自动准备数据库。

部署完成后，把 `NEXT_PUBLIC_BASE_URL` 改成实际域名，再重新部署一次。

### Netlify

点上方 **Deploy to Netlify**，或导入本仓库。`netlify.toml` 已写好构建命令，Netlify 会自动安装 Next.js 运行时。在站点的环境变量里填入上表中的值。

### Cloudflare

Cloudflare Pages 目前只能托管 Next.js 静态导出。Notabase 需要服务端接口（管理员登录、新手引导、删除账号），所以请部署到 **Cloudflare Workers**。上方按钮会走这条路径。

也可以在控制台手动连接仓库：

1. 打开 **Workers & Pages**，连接本仓库
2. Build command：`npx opennextjs-cloudflare build`
3. Deploy command：`npx wrangler deploy`
4. 把上表中的变量同时加到 **Build variables** 和 **Worker secrets**
5. 首次部署后，把 `NEXT_PUBLIC_BASE_URL` 设为 `*.workers.dev` 地址或自定义域名，再部署一次

本地预览 Cloudflare 构建：

```bash
npm install
npm run preview
```

## 本地运行

1. 安装依赖：`npm install`
2. 复制 `.env.local.example` 为 `.env.local`，填入 Supabase 和管理员变量
3. 如果数据库还是空的，设置 `SUPABASE_DB_URL`，然后执行 `npm run build`；也可以手动在 Supabase SQL editor 中依次执行 [`scripts/schema.sql`](scripts/schema.sql) 和 [`scripts/storage-setup.sql`](scripts/storage-setup.sql)
4. 开发模式：`npm run dev`，打开 http://localhost:3000
5. 生产模式：`npm run build` 后执行 `npm start -- --port 3000`

未设置 `ADMIN_USERNAME` 和 `ADMIN_PASSWORD` 时，应用仍使用原来的邮箱注册和登录。

## 测试

### 单元测试

```bash
npm test
```

### 端到端测试

端到端测试使用 [Playwright](https://playwright.dev)，需要本地 Supabase。

首次准备：

1. 安装 Docker 和 [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)（v2.121 或更高）
2. 运行 `npx playwright install chromium`

运行：

1. 启动 Docker
2. 运行 `supabase start`
3. 把本地地址和密钥写入 `.env.test`：

   ```bash
   supabase status --env --output-format text --override-name API_URL=NEXT_PUBLIC_SUPABASE_URL,ANON_KEY=NEXT_PUBLIC_SUPABASE_KEY,SERVICE_ROLE_KEY=SUPABASE_SERVICE_KEY,DB_URL=SEED_DB_URL > .env.test
   ```

4. 运行 `NODE_ENV=test npm run dev`。如果 3000 端口没有服务，Playwright 会改用 `npm start`，这时需要先执行 `npm run build`
5. 运行 `npm run e2e`，或 `npm run e2e:ui`

## 许可证

Notabase 使用 AGPL 许可证，个人使用免费。

商业使用请联系原作者。
