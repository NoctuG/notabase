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

const applyMigrations = () => {
  const result = spawnSync(
    'npx',
    [
      '--no-install',
      'supabase',
      'db',
      'push',
      `--remote=${dbUrl}`,
      '--include-all',
      '--skip-vault',
      '--yes',
    ],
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

const main = async () => {
  const client = new Client({
    connectionString: dbUrl,
    ssl:
      dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')
        ? false
        : { rejectUnauthorized: false },
  });
  await client.connect();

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
  } finally {
    await client.end();
  }

  applyMigrations();
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
