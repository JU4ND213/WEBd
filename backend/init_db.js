const { Client } = require('pg');
const fs = require('fs');
const path = require('path'); 

// <-- RUTAS CORREGIDAS: Como vimos en tu captura, 'database' está al lado de este script.
// Ya no usamos '..', buscamos directamente adentro de la carpeta 'database' actual.
const schemaPath = path.join(__dirname, 'database', 'schema.sql');
const seedsPath = path.join(__dirname, 'database', 'seeds.sql');

async function init() {
  const defaultClient = new Client({
    user: 'postgres',
    password: process.env.DB_PASSWORD || '09230213',
    host: 'localhost',
    port: 5432,
    database: 'postgres'
  });

  try {
    await defaultClient.connect();
    console.log('Connected to default postgres');
    
    const res = await defaultClient.query("SELECT 1 FROM pg_database WHERE datname = 'renewable_energy_portal_dev'");
    if (res.rowCount === 0) {
       console.log('Creating database renewable_energy_portal_dev');
       await defaultClient.query("CREATE DATABASE renewable_energy_portal_dev");
    } else {
       console.log('Database already exists.');
    }
    await defaultClient.end();

    const dbClient = new Client({
      user: 'postgres',
      password: process.env.DB_PASSWORD || '09230213',
      host: 'localhost',
      port: 5432,
      database: 'renewable_energy_portal_dev'
    });
    await dbClient.connect();
    console.log('Connected to target DB');
    
    try {
      // Lee y ejecuta el archivo schema.sql
      const schema = fs.readFileSync(schemaPath, 'utf8');
      await dbClient.query(schema);
      console.log('Schema loaded successfully');
    } catch(err) {
      console.log('Schema error (might not exist or already loaded):', err.message);
    }

    try {
      // Lee y ejecuta el archivo seeds.sql
      const seeds = fs.readFileSync(seedsPath, 'utf8');
      await dbClient.query(seeds);
      console.log('Seeds loaded successfully');
    } catch(err) {
      console.log('Seeds error (might not exist or already loaded):', err.message);
    }

    // Default User Admin
    try {
      const bcrypt = require('bcryptjs');
      const hash = await bcrypt.hash('admin123', 10);
      const existing = await dbClient.query("SELECT * FROM users WHERE email='admin@admin.com'");
      if (existing.rowCount === 0) {
        const userRes = await dbClient.query(`INSERT INTO users (email, first_name, last_name, password_hash, is_active) VALUES ('admin@admin.com', 'Admin', 'User', $1, true) RETURNING id`, [hash]);
        const userId = userRes.rows[0].id;
        
        const roleRes = await dbClient.query(`SELECT id FROM roles WHERE name='admin'`);
        if(roleRes.rowCount > 0) {
          await dbClient.query(`INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)`, [userId, roleRes.rows[0].id]);
        }
        console.log('Admin user created successfully! email: admin@admin.com / password: admin123');
      } else {
        console.log('Admin user already exists!');
      }
    } catch(err) {
      console.error('Error creating admin:', err.message);
    }

    await dbClient.end();
  } catch (e) {
    console.error('Global Error:', e.message);
  }
}

init();