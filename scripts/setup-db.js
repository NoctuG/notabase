/* oxlint-disable typescript/no-var-requires */
// Prepares a self-hosted or production database before `next build`.
// Fresh databases get schema.sql and storage-setup.sql. Existing databases get
// pending migrations. schema.sql drops tables, so it never runs twice.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const loadEnvFile = (fileName) => {
  const filePath = path.join(__dirname, '..', fileName);
  if (!fs.existsSync(filePath)) {
    return;
  }
  for (const line of fs.readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) {
      continue;
    }
    const separator = trimmed.indexOf('=');
    if (separator === -1) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
};

loadEnvFile('.env.local');
loadEnvFile('.env');

const dbUrl = process.env.SUPABASE_DB_URL;
if (!dbUrl) {
  if (process.env.VERCEL_ENV === 'production') {
    console.error(
      'SUPABASE_DB_URL is not set. Add the production session pooler connection string so the database can be set up.'
    );
    process.exit(1);
  }
  console.log('Skipping database setup because SUPABASE_DB_URL is not set.');
  process.exit(0);
}

const runSqlFile = async (client, fileName) => {
  const filePath = path.join(__dirname, fileName);
  const sql = fs.readFileSync(filePath, 'utf8');
  await client.query(sql);
};

const runSupabase = (args) => {
  const result = spawnSync(
    'npx',
    ['--no-install', 'supabase', ...args, `--remote=${dbUrl}`, '--yes'],
    {
      stdio: 'inherit',
      env: { ...process.env, SUPABASE_DB_MIGRATIONS_ENABLED: 'true' },
      shell: process.platform === 'win32',
    }
  );
  if ((result.status ?? 1) !== 0) {
    process.exit(result.status ?? 1);
  }
};

// schema.sql records no migration history, and older migrations fail when
// replayed over it. A database with no history whose schema already includes
// this migration has everything up to it.
const BASELINE_VERSION = '20261222054848';

const needsBaseline = async (client) => {
  const { rows } = await client.query(`
    select
      to_regclass('supabase_migrations.schema_migrations') as history_table,
      to_regprocedure('public.get_published_notes(uuid)') is not null
        and not exists (
          select 1 from pg_policies
          where schemaname = 'public'
            and tablename = 'notes'
            and policyname = 'Enable select for public notes'
        ) as at_baseline
  `);
  if (!rows[0].at_baseline) {
    return false;
  }
  if (!rows[0].history_table) {
    return true;
  }
  const history = await client.query(
    'select 1 from supabase_migrations.schema_migrations limit 1'
  );
  return history.rows.length === 0;
};

const baselineVersions = () =>
  fs
    .readdirSync(path.join(__dirname, '..', 'supabase', 'migrations'))
    .map((fileName) => fileName.split('_')[0])
    .filter((version) => version <= BASELINE_VERSION);

const main = async () => {
  const client = new Client({
    connectionString: dbUrl,
    ssl:
      dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
  });
  await client.connect();
  let markBaseline = false;

  try {
    const { rows } = await client.query(
      "select to_regclass('public.users') as users_table"
    );
    const hasSchema = Boolean(rows[0]?.users_table);

    if (!hasSchema) {
      console.log('No Notabase schema found. Applying schema.sql.');
      await runSqlFile(client, 'schema.sql');
      await runSqlFile(client, 'storage-setup.sql');
      console.log('Database schema is ready.');
      return;
    }

    console.log(
      'Existing schema found. Applying storage setup and migrations.'
    );
    await runSqlFile(client, 'storage-setup.sql');
    markBaseline = await needsBaseline(client);
  } finally {
    await client.end();
  }

  if (markBaseline) {
    runSupabase([
      'migration',
      'repair',
      '--status',
      'applied',
      ...baselineVersions(),
    ]);
  }
  runSupabase(['db', 'push', '--include-all', '--skip-vault']);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
