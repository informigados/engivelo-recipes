import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import type { Pool } from 'pg';

const files = ['001-auth.sql', '002-tenants.sql', '003-task-status.sql', '004-synthetic-billing.sql'];

export async function migrateDatabase(pool: Pool, targetVersion = files.length) {
  if (!Number.isInteger(targetVersion) || targetVersion < 1 || targetVersion > files.length) {
    throw new Error('Unknown migration target version.');
  }

  const migrations = await Promise.all(files.map(async (file, index) => {
    const sql = (await readFile(new URL(`../../migrations/${file}`, import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
    const digest = createHash('sha256').update(sql).digest('hex');
    return { version: index + 1, sql, digest };
  }));
  const client = await pool.connect();
  let committed = false;
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(193846661, 1)');
    await client.query(`
      CREATE TABLE IF NOT EXISTS recipe_migration (
        version integer PRIMARY KEY,
        digest text NOT NULL
      )
    `);
    const { rows } = await client.query<{ version: number; digest: string }>(
      'SELECT version, digest FROM recipe_migration ORDER BY version',
    );
    for (const [index, row] of rows.entries()) {
      if (row.version !== migrations[index]?.version || row.digest !== migrations[index]?.digest) {
        throw new Error(`Migration history differs at version ${row.version}.`);
      }
    }
    if (rows.length > targetVersion) throw new Error('Migration downgrades are unsupported.');

    for (const { version, sql, digest } of migrations.slice(rows.length, targetVersion)) {
      await client.query(sql);
      await client.query('INSERT INTO recipe_migration (version, digest) VALUES ($1, $2)', [version, digest]);
    }
    await client.query('COMMIT');
    committed = true;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], 'Migration and rollback both failed.');
    }
    throw error;
  } finally {
    client.release(!committed);
  }
}
