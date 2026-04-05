const { Client } = require('pg');
const fs = require('fs');

async function init() {
  const defaultClient = new Client({
    user: 'postgres',
    password: process.env.DB_PASSWORD || '1234',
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
      password: process.env.DB_PASSWORD || '1234',
      host: 'localhost',
      port: 5432,
      database: 'renewable_energy_portal_dev'
    });
    await dbClient.connect();
    console.log('Connected to target DB');
    
    try {
      const schema = fs.readFileSync('/home/kevin/Documentos/web_portal/database/schema.sql', 'utf8');
      await dbClient.query(schema);
      console.log('Schema loaded');
    } catch(err) {
      console.log('Schema might already be partially loaded or error:', err.message);
    }

    try {
      const seeds = fs.readFileSync('/home/kevin/Documentos/web_portal/database/seeds.sql', 'utf8');
      await dbClient.query(seeds);
      console.log('Seeds loaded');
    } catch(err) {
      console.log('Seeds might already be loaded or error:', err.message);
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
    console.error('Global Error', e.message);
  }
}
init();
