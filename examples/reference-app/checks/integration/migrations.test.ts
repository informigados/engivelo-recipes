import { randomBytes } from 'node:crypto';
import { expect, it } from 'vitest';
import { migrateDatabase } from '../../src/lib/migrations.ts';
import { demoTenants, seedTenant, seedUser } from '../../src/lib/setup.ts';
import { withTestDatabase } from '../test-database.ts';

it('initializes a blank database once under concurrent migration calls', async () => {
  await withTestDatabase(async (pool) => {
    await Promise.all([migrateDatabase(pool), migrateDatabase(pool)]);
    const applied = await pool.query('SELECT version FROM recipe_migration ORDER BY version');
    expect(applied.rows).toEqual([{ version: 1 }, { version: 2 }, { version: 3 }, { version: 4 }]);
    expect((await pool.query('SELECT status FROM project_task')).rowCount).toBe(0);

    await pool.query("UPDATE recipe_migration SET digest = 'changed' WHERE version = 2");
    await expect(migrateDatabase(pool)).rejects.toThrow('Migration history differs at version 2');
  });
});

it('upgrades a populated previous version and backfills status', async () => {
  await withTestDatabase(async (pool, config) => {
    await migrateDatabase(pool, 2);
    const email = 'upgrade@example.test';
    const password = randomBytes(18).toString('base64url');
    const userId = await seedUser(pool, config, email, password);
    const { tenantId, projectId } = demoTenants.alpha;
    await seedTenant(pool, demoTenants.alpha, userId);
    await pool.query('INSERT INTO project_task (tenant_id, project_id, title) VALUES ($1, $2, $3)', [
      tenantId, projectId, 'Keep this task',
    ]);

    await migrateDatabase(pool);
    const record = await pool.query('SELECT title, status FROM project_task');
    expect(record.rows).toEqual([{ title: 'Keep this task', status: 'open' }]);
    await expect(pool.query("UPDATE project_task SET status = 'invalid'")).rejects.toMatchObject({ code: '23514' });
    await expect(migrateDatabase(pool, 2)).rejects.toThrow('downgrades are unsupported');
  });
});

it('rolls back preceding changes when a migration cannot complete', async () => {
  await withTestDatabase(async (pool) => {
    await pool.query('CREATE TABLE project (sentinel text)');
    await expect(migrateDatabase(pool)).rejects.toMatchObject({ code: '42P07' });
    const result = await pool.query(`
      SELECT to_regclass('public."user"') AS auth_table,
             to_regclass('public.recipe_migration') AS history_table
    `);
    expect(result.rows).toEqual([{ auth_table: null, history_table: null }]);
    expect((await pool.query('SELECT sentinel FROM project')).rowCount).toBe(0);
  });
});
