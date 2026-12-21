import { z } from 'zod';
import { getPool } from './database.ts';

export const creditEvent = z.strictObject({
  id: z.uuid(),
  type: z.literal('credits.granted'),
  tenantId: z.uuid().transform((id) => id.toLowerCase()),
  credits: z.number().int().min(1).max(100),
});

export async function grantSyntheticCredits(event: z.infer<typeof creditEvent>) {
  const pool = getPool();
  const applied = await pool.query(`
    WITH accepted AS (
      INSERT INTO synthetic_credit_event (id, tenant_id, credits)
      SELECT $1, id, $3 FROM tenant WHERE id = $2
      ON CONFLICT (id) DO NOTHING
      RETURNING tenant_id, credits
    )
    INSERT INTO synthetic_credit_balance (tenant_id, credits)
    SELECT tenant_id, credits FROM accepted
    ON CONFLICT (tenant_id) DO UPDATE
    SET credits = synthetic_credit_balance.credits + EXCLUDED.credits
  `, [event.id, event.tenantId, event.credits]);
  if (applied.rowCount === 1) return 'applied';

  const { rows: [record] } = await pool.query<{ tenant_id: string; credits: number }>(
    'SELECT tenant_id, credits FROM synthetic_credit_event WHERE id = $1', [event.id],
  );
  if (!record) return 'unknown_tenant';
  return record.tenant_id === event.tenantId && record.credits === event.credits ? 'duplicate' : 'conflict';
}
