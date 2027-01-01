# Notabase

[![Twitter](https://img.shields.io/twitter/follow/notabase?style=social)](https://twitter.com/notabase)

[Notabase](https://notabase.io) is a personal knowledge base for networked thinking.

It lets you connect knowledge and form ideas by linking notes together. These links allow you to traverse your notes like webpages and find connections that you never would have thought of otherwise. Think of it as a personal Wikipedia for your brain that you can edit and browse as you like. As you add more notes, it gets more powerful!

It is inspired by note-taking apps such as Notion, Obsidian, Typora, and Roam Research.

![demo](https://user-images.githubusercontent.com/4218237/135161184-88b3afa8-3f64-46c2-82e8-d0a22d285642.gif)

## Features

- 📖 Browse your notes with **page stacking** (similar to [Andy's working notes](https://notes.andymatuschak.org/About_these_notes))
- 📝 **WYSIWYG editor** with markdown support makes it easy to read and edit notes
- 🔗 **Linked/unlinked references** let you see other notes that reference a specific note
- #️⃣ **Organize your notes** with links, tags, and nested notes
- 📱 Can be installed as a **Progressive Web App (PWA)** for faster loading and offline viewing
- ☁ Your notes are **synced to the cloud** and can be **accessed on any device**
- 🔀 Use the **graph view** to analyze your knowledge graph
- 🔍 **Full-text search** lets you easily find relevant notes
- 🤝 **Import** or **export** your notes at any time
- 🙌 **Open source** with community involvement and transparent development
- 🚀 And much more!

## Documentation & Support

If you need help getting started with Notabase, check out our [Help Center](https://notabase.io/publish/ed280468-4096-4b21-8298-4a97c4eb990e/note/59df6332-0356-4c06-83ba-a90682ab18fc/).

## Sponsors

Special thanks to the following companies for their support:

- [Fluxmail](https://fluxmail.ai?ref=notabase.io)
- [ExploreJobs.ai](https://explorejobs.ai?ref=notabase.io)

Sponsors make it possible for me to continue developing Notabase. Your support is greatly appreciated!

[Become a sponsor](https://github.com/sponsors/churichard)

## Self-hosting / running locally

Notabase is currently focused on the hosted experience, but it is possible for you to self-host it as well. Here are some steps that you need to take to get it running locally:

1. Notabase uses Supabase as the backend (for authentication, database, and storage), so you'll have to make a [Supabase](https://supabase.io) account. If you prefer to self-host Supabase, you can follow the instructions in their [docs](https://supabase.io/docs/guides/self-hosting).
2. Copy `.env.local.example` into `.env.local` and fill in the `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_KEY`, and `SUPABASE_SERVICE_KEY` variables from your [Supabase dashboard](https://app.supabase.io). Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` to create the first user from environment variables. The other environment variables are optional.
3. Create your database tables. Apply [full schema](https://github.com/NoctuG/notabase/blob/main/scripts/schema.sql) and [storage setup](https://github.com/NoctuG/notabase/blob/main/scripts/storage-setup.sql), or set `SUPABASE_DB_URL` and let `npm run build` apply them on an empty database.
4. In your local environment, install the packages using `npm install`, and then build and run the project using `npm run build` and `npm start -- --port 3000`. You will be able to see Notabase running on http://localhost:3000. Alternatively, for a development environment, run `npm run dev`.

When `ADMIN_USERNAME` and `ADMIN_PASSWORD` are both set, Notabase creates that admin user, gives it the Pro plan, and turns off public signup. Sign in with that username and password. To change the password, update `ADMIN_PASSWORD` and restart or redeploy.

> [!IMPORTANT]
> The hosted and self-hosted versions of Notabase share the same codebase, so by default, there is a cap on the number of notes you can create. You can circumvent this by inserting a new row in the `subscriptions` table for your user id, with `pro` in the `plan_id` column and `active` in the `subscription_status` column. Admin login does this automatically.

## One-click deploy

Create a Supabase project first, then deploy this repository. Each button asks for the environment variables below.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FNoctuG%2Fnotabase&env=NEXT_PUBLIC_SUPABASE_URL,NEXT_PUBLIC_SUPABASE_KEY,SUPABASE_SERVICE_KEY,SUPABASE_DB_URL,ADMIN_USERNAME,ADMIN_PASSWORD,NEXT_PUBLIC_BASE_URL&envDefaults=%7B%22ADMIN_USERNAME%22%3A%22admin%22%7D&envDescription=Supabase%20keys%2C%20the%20database%20URL%2C%20and%20the%20admin%20username%20and%20password.&envLink=https%3A%2F%2Fgithub.com%2FNoctuG%2Fnotabase%23one-click-deploy)

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/NoctuG/notabase)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/NoctuG/notabase)

| Variable                   | Purpose                                                                          |
| -------------------------- | -------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL                                                             |
| `NEXT_PUBLIC_SUPABASE_KEY` | Supabase anon public key                                                         |
| `SUPABASE_SERVICE_KEY`     | Supabase service role key                                                        |
| `SUPABASE_DB_URL`          | Postgres connection string. The first deploy creates tables if they are missing. |
| `ADMIN_USERNAME`           | Admin username. A name without `@` is stored as `<username>@notabase.local`.     |
| `ADMIN_PASSWORD`           | Admin password                                                                   |
| `NEXT_PUBLIC_BASE_URL`     | Public site URL, used for auth redirects                                         |

### Vercel

Use the button above, or import the GitHub repository. `vercel.json` runs `npm run build`, which sets up the database when `SUPABASE_DB_URL` is set.

### Netlify

Use the button above, or import the repository. `netlify.toml` sets the build command. Netlify installs the Next.js runtime automatically.

### Cloudflare Pages

Cloudflare Pages can host a static Next.js export, but this app needs server routes for admin login, onboarding, and account deletion. Deploy it on Cloudflare Workers with the button above, which is the current Cloudflare path for a full Next.js app. After the first deploy, set the same environment variables as Worker secrets and build variables, then set `NEXT_PUBLIC_BASE_URL` to the `*.workers.dev` URL or your custom domain.

To deploy from the dashboard instead:

1. Open **Workers & Pages** and connect this repository.
2. Build command: `npx opennextjs-cloudflare build`
3. Deploy command: `npx wrangler deploy`

## Testing

### Unit tests

You can run unit tests by running `npm run test`.

### End-to-end tests

The end-to-end tests use [Playwright](https://playwright.dev).

First-time setup:

1. Install Docker and the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started) (v2.121 or later).
2. Run `npx playwright install chromium` to download the browser the tests use.

To run tests:

1. Start Docker.
2. Run `supabase start`. Each checkout (directory and git branch) gets its own local Supabase with its own ports, so worktrees don't share a database.
3. Write the local URLs and keys to `.env.test`:
   ```bash
   supabase status --env --output-format text --override-name API_URL=NEXT_PUBLIC_SUPABASE_URL,ANON_KEY=NEXT_PUBLIC_SUPABASE_KEY,SERVICE_ROLE_KEY=SUPABASE_SERVICE_KEY,DB_URL=SEED_DB_URL > .env.test
   ```
4. Run `NODE_ENV=test npm run dev`. If nothing is running on port 3000, Playwright runs `npm start` instead, which needs a production build from `npm run build`.
5. Run `npm run e2e` to run the tests in the CLI, or `npm run e2e:ui` to open them in Playwright's UI.

## License

Notabase is licensed under the AGPL license, and is free for personal use.

If you'd like to use Notabase for commercial use, please contact me for a commercial license.
