const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

async function runFile(filePath) {
  const absoluteInput = path.isAbsolute(filePath) ? filePath : path.resolve(process.cwd(), filePath);

  let absolute = absoluteInput;
  if (!fs.existsSync(absolute)) {
    // try repo-level database folder (../database relative to backend)
    const tryPaths = [
      path.resolve(__dirname, '..', '..', 'database', path.basename(filePath)),
      path.resolve(__dirname, '..', '..', filePath),
      path.resolve(process.cwd(), '..', filePath),
    ];

    const found = tryPaths.find(p => fs.existsSync(p));
    if (found) {
      absolute = found;
    } else {
      console.error('File not found. Tried:', absoluteInput, ...tryPaths);
      process.exit(1);
    }
  }

  const sql = fs.readFileSync(absolute, 'utf8');

  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'postgres',
  });

  try {
    await client.connect();
    console.log('Connected to', client.database);
    await client.query('BEGIN');

    // Naive split on semicolons — works for typical schema/seeds files
    const statements = sql
      .split(/;\s*\n/)
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const stmt of statements) {
      try {
        await client.query(stmt);
      } catch (err) {
        console.error('Error executing statement:', err.message);
        console.error('Statement snippet:', stmt.substring(0, 200));
        throw err;
      }
    }

    await client.query('COMMIT');
    console.log('SQL file executed successfully:', absolute);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Failed to run SQL file:', err.message);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

async function main() {
  const file = process.argv[2];
  if (!file) {
    console.error('Usage: node database/run_sql.js <path/to/file.sql>');
    process.exit(1);
  }
  await runFile(file);
}

main();
