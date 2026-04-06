const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

async function check() {
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '09230213',
    database: process.env.DB_NAME || 'postgres',
  });

  try {
    await client.connect();
    console.log('Conectado a la base de datos:', client.database);

    const res = await client.query('SELECT NOW() as now, version() as version');
    console.log('Respuesta de la BD:', res.rows[0]);

    // Optional: list a few tables
    const tables = await client.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name LIMIT 10");
    console.log('Tablas públicas (hasta 10):', tables.rows.map(r => `${r.table_schema}.${r.table_name}`).join(', ') || '(ninguna)');

    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Error conectando a la BD:', err.message);
    try { await client.end(); } catch (e) { }
    process.exit(2);
  }
}

check();
