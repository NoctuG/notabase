# Notabase

一个面向网状思考的个人知识库：把笔记互相链接，像浏览网页一样在笔记之间跳转。

本仓库基于 [churichard/notabase](https://github.com/churichard/notabase)，增加了 Vercel、Netlify、Cloudflare 一键部署，以及用环境变量预设管理员账号。

![demo](https://user-images.githubusercontent.com/4218237/135161184-88b3afa8-3f64-46c2-82e8-d0a22d285642.gif)

- [功能](#功能)
- [部署](#部署)
- [环境变量](#环境变量)
- [账号与登录](#账号与登录)
- [升级与数据库](#升级与数据库)
- [本地开发](#本地开发)
- [测试](#测试)
- [常见问题](#常见问题)
- [许可证](#许可证)

## 功能

- 所见即所得编辑器，支持 Markdown
- 双向链接、反向链接、标签和嵌套笔记
- 页面堆叠浏览、图谱视图、全文搜索
- 导入和导出
- 云端同步，可安装为 PWA 并离线查看

技术栈：Next.js、React、Supabase（认证、Postgres、存储）、Slate、Zustand。

## 部署

整个过程分三步：准备 Supabase，点部署按钮，登录。

### 第 1 步：准备 Supabase

在 [Supabase](https://supabase.com/dashboard) 新建一个项目，记下这四个值：

| 在 Supabase 中的位置             | 对应的环境变量             |
| -------------------------------- | -------------------------- |
| Project URL                      | `NEXT_PUBLIC_SUPABASE_URL` |
| API Keys 中的 `anon` key         | `NEXT_PUBLIC_SUPABASE_KEY` |
| API Keys 中的 `service_role` key | `SUPABASE_SERVICE_KEY`     |
| Connect 中的 Session pooler URI  | `SUPABASE_DB_URL`          |

- 连接串要用 **Session pooler**。直连地址默认只支持 IPv6，多数构建环境连不上。
- 把连接串里的密码占位符换成数据库密码。密码含 `@`、`#`、`/` 等字符时需要做 URL 编码。
- 只给自己用时，请在 **Authentication** 设置中关闭 **Allow new users to sign up**。应用隐藏注册页并不会关闭 Supabase 的注册接口。管理员账号不受这个开关影响。

### 第 2 步：部署

选一个平台点按钮，按提示填写[环境变量](#环境变量)。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNoctuG%2Fnotabase&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_KEY,SUPABASE_SERVICE_KEY,SUPABASE_DB_URL,ADMIN_USERNAME,ADMIN_PASSWORD&envDefaults=%7B%22ADMIN_USERNAME%22%3A%22admin%22%7D&envDescription=%E5%A1%AB%E5%86%99%20Supabase%20%E5%AF%86%E9%92%A5%E3%80%81%E6%95%B0%E6%8D%AE%E5%BA%93%E8%BF%9E%E6%8E%A5%E4%B8%B2%EF%BC%8C%E4%BB%A5%E5%8F%8A%E7%AE%A1%E7%90%86%E5%91%98%E7%94%A8%E6%88%B7%E5%90%8D%E5%92%8C%E5%AF%86%E7%A0%81%E3%80%82&envLink=https%3A%2F%2Fgithub.com%2FNoctuG%2Fnotabase%23%E7%8E%AF%E5%A2%83%E5%8F%98%E9%87%8F)

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/NoctuG/notabase)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/NoctuG/notabase)

首次构建时，空数据库会自动建表并配置存储桶。

#### Vercel

- 只有 `main` 分支会自动部署。
- 生产构建必须设置 `SUPABASE_DB_URL`，否则构建失败。
- 站点地址自动识别，使用自定义域名时可以用 `NEXT_PUBLIC_BASE_URL` 覆盖。

#### Netlify

- 构建命令和 Node 版本已写在 `netlify.toml` 中。
- 站点地址自动识别。
- `SUPABASE_DB_URL` 建议只给 Production 环境，避免预览构建改动正式数据库。

#### Cloudflare Workers

应用有服务端接口，而 Cloudflare Pages 对 Next.js 只支持静态导出，所以这里部署到 Workers。

手动连接仓库时：

1. 在 **Workers & Pages** 中连接本仓库。
2. Build command 填 `npx opennextjs-cloudflare build`，Deploy command 填 `npx wrangler deploy`。
3. 把环境变量同时加到 **Build variables** 和 **Variables and Secrets**。构建和运行各读一份。

部署完成后，把 `NEXT_PUBLIC_BASE_URL` 设为 `*.workers.dev` 地址或自定义域名，再部署一次。

### 第 3 步：登录

打开站点的 `/login`，输入 `ADMIN_USERNAME` 和 `ADMIN_PASSWORD`。

## 环境变量

| 变量                       | 必填                | 说明                                     |
| -------------------------- | ------------------- | ---------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL` | 是                  | Supabase 项目 URL                        |
| `NEXT_PUBLIC_SUPABASE_KEY` | 是                  | Supabase `anon` key                      |
| `SUPABASE_SERVICE_KEY`     | 是                  | `service_role` key，仅服务端使用，勿公开 |
| `SUPABASE_DB_URL`          | Vercel 生产环境必填 | 用于构建时建表和迁移                     |
| `ADMIN_USERNAME`           | 使用管理员登录时    | 管理员用户名                             |
| `ADMIN_PASSWORD`           | 使用管理员登录时    | 管理员密码，至少 6 位                    |
| `NEXT_PUBLIC_BASE_URL`     | Cloudflare 上需要   | 站点公开地址，用于邮件和账单的回跳链接   |

其他平台不设置 `SUPABASE_DB_URL` 时会跳过数据库步骤，需要自己[手动建表](#手动建表)。

`NEXT_PUBLIC_*` 在构建时写入，修改后需要重新部署。

以下变量都是可选的：

| 变量                                                  | 用途                  |
| ----------------------------------------------------- | --------------------- |
| `STRIPE_SECRET_KEY`、`STRIPE_WEBHOOK_SECRET`          | Stripe 付费订阅       |
| `EMAILOCTOPUS_KEY`                                    | 邮件列表              |
| `NEXT_PUBLIC_POSTHOG_KEY`、`NEXT_PUBLIC_POSTHOG_HOST` | PostHog 统计          |
| `POSTHOG_PROJECT_ID`、`POSTHOG_API_KEY`               | 构建时上传 source map |

## 账号与登录

**管理员模式**（同时设置 `ADMIN_USERNAME` 和 `ADMIN_PASSWORD`）：

- 应用自动创建该账号并开通 Pro，没有笔记数量上限。
- 登录页使用用户名和密码，注册页会跳转到登录页。
- 用户名不含 `@` 时区分大小写，在 Supabase 中保存为 `<用户名小写>@notabase.local`。
- 改密码：修改 `ADMIN_PASSWORD` 后重新部署。
- 改用户名会创建一个新账号，原账号和笔记保留，但不会迁移过去。

**邮箱模式**（不设置这两个变量）：使用邮箱注册和登录。请在 Supabase 的 **Authentication → URL Configuration** 中填写站点地址，否则邮件里的链接无法跳回。

## 升级与数据库

把你的仓库同步到最新代码并重新部署即可。设置了 `SUPABASE_DB_URL` 时，构建会自动处理数据库：

- 空数据库：执行 `scripts/schema.sql` 和 `scripts/storage-setup.sql`。
- 已有数据：更新存储配置，并应用尚未执行的 `supabase/migrations/`。

升级前建议先备份数据库。

### 手动建表

在 Supabase SQL Editor 中依次执行 [`scripts/schema.sql`](scripts/schema.sql) 和 [`scripts/storage-setup.sql`](scripts/storage-setup.sql)。

> `schema.sql` 会删除已有的表，只能在空数据库上执行。

## 本地开发

需要 Node.js 24 和一个 Supabase 项目。

```bash
npm install
cp .env.local.example .env.local   # 填入你的值
npm run dev                        # http://localhost:3000
```

`npm run dev` 不会建表。空数据库请先[手动建表](#手动建表)，或执行一次 `npm run build`。注意 `npm run build` 会对 `SUPABASE_DB_URL` 指向的数据库做改动。

| 命令                   | 作用                                                   |
| ---------------------- | ------------------------------------------------------ |
| `npm run build`        | 准备数据库并做生产构建                                 |
| `npm start`            | 运行生产构建                                           |
| `npm run preview`      | 本地预览 Cloudflare 构建（建议用 WSL 或 Linux、macOS） |
| `npm run typecheck`    | 类型检查                                               |
| `npm run lint`         | 代码检查                                               |
| `npm run format:check` | 格式检查，`npm run format` 自动修复                    |

## 测试

单元测试：

```bash
npm test
```

端到端测试使用 [Playwright](https://playwright.dev) 和本地 Supabase。先安装 Docker 和 [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started)（v2.121 或更高），并运行 `npx playwright install chromium`。然后启动 Docker：

```bash
supabase start
supabase status --env --output-format text --override-name API_URL=NEXT_PUBLIC_SUPABASE_URL,ANON_KEY=NEXT_PUBLIC_SUPABASE_KEY,SERVICE_ROLE_KEY=SUPABASE_SERVICE_KEY,DB_URL=SEED_DB_URL > .env.test
NODE_ENV=test npm run dev
```

另开一个终端运行 `npm run e2e` 或 `npm run e2e:ui`。如果 3000 端口没有服务，Playwright 会执行 `npm start`，这时需要先 `npm run build`。

## 常见问题

**构建时报数据库连接错误**
确认使用的是 Session pooler 连接串，并且密码已做 URL 编码。

**用管理员账号登录失败**
确认两个管理员变量都已设置、密码不少于 6 位、`SUPABASE_SERVICE_KEY` 是 `service_role` key。修改变量后要重新部署。

**邮件里的链接指向错误的地址**
设置 `NEXT_PUBLIC_BASE_URL` 并重新部署，同时检查 Supabase 的 URL Configuration。

## 许可证

本项目使用 [AGPL](LICENSE) 许可证，个人使用免费。商业使用请联系原作者。
