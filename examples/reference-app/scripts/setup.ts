import { readConfig } from '../src/lib/config.ts';
import { createPool } from '../src/lib/database.ts';
import { migrateDatabase } from '../src/lib/migrations.ts';
import { demoTenants, seedTenant, seedUser } from '../src/lib/setup.ts';

try {
  const config = readConfig(process.env);
  const db = new URL(config.databaseUrl);
  const seed = process.argv.includes('--seed');
  const password = process.env.DEMO_PASSWORD;
  if (db.hostname !== '127.0.0.1' || db.pathname !== '/recipes' || db.search) {
    throw new Error('Database setup requires a loopback recipes database.');
  }
  if (seed && (!password || password.length < 12)) {
    throw new Error('Seeding requires a DEMO_PASSWORD of at least 12 characters.');
  }
  const pool = createPool(config.databaseUrl);
  try {
    await migrateDatabase(pool);
    if (seed && password) {
      const member = await seedUser(pool, config, 'member@example.test', password);
      const otherMember = await seedUser(pool, config, 'other-member@example.test', password);
      const admin = await seedUser(pool, config, 'admin@example.test', password);
      await pool.query('INSERT INTO app_admin (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [admin]);
      await seedTenant(pool, demoTenants.alpha, member);
      await seedTenant(pool, demoTenants.beta, otherMember);
    }
    console.log(seed ? 'Demo database prepared.' : 'Database migrations applied.');
  } finally {
    await pool.end();
  }
} catch {
  console.error('Database setup failed. Check the loopback database, migrations, configuration, and DEMO_PASSWORD.');
  process.exitCode = 1;
}
