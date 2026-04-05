const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

async function runStatements(client, sql) {
  const statements = sql
    .split(/;\s*\n/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const stmt of statements) {
    await client.query(stmt);
  }
}

async function reset() {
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

    console.log('Dropping public schema (this will delete ALL data)...');
    await client.query('DROP SCHEMA public CASCADE');
    await client.query('CREATE SCHEMA public');

    const schemaPath = path.resolve(__dirname, '..', '..', 'database', 'schema.sql');
    const seedsPath = path.resolve(__dirname, '..', '..', 'database', 'seeds.sql');

    if (!fs.existsSync(schemaPath)) throw new Error('schema.sql not found: ' + schemaPath);
    if (!fs.existsSync(seedsPath)) throw new Error('seeds.sql not found: ' + seedsPath);

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedsSql = fs.readFileSync(seedsPath, 'utf8');

    console.log('Applying schema...');
    await runStatements(client, schemaSql);

    console.log('Applying seeds...');
    await runStatements(client, seedsSql);

    console.log('Database reset completed successfully.');
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Reset failed:', err.message);
    try { await client.end(); } catch(e){}
    process.exit(1);
  }
}

reset();
