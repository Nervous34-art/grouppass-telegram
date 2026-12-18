
import { pool } from '../config/database.js';

export interface PlanInput {
  name: string;
  priceStars: number;
  durationDays: number;
  perks: string[];
  isRecurring: boolean;
}

export interface Plan {
  id: string;
  name: string;
  priceStars: number;
  durationDays: number;
  perks: string[];
  isRecurring: boolean;
  status: 'active' | 'paused';
  subscriberCount: number;
  createdAt: string;
}

interface PlanRow {
  id: string;
  name: string;
  price_stars: number;
  duration_days: number;
  perks: string[];
  is_recurring: boolean;
  status: 'active' | 'paused';
  subscriber_count: number;
  created_at: Date;
}

function mapPlan(row: PlanRow): Plan {
  return {
    id: row.id,
    name: row.name,
    priceStars: row.price_stars,
    durationDays: row.duration_days,
    perks: row.perks,
    isRecurring: row.is_recurring,
    status: row.status,
    subscriberCount: row.subscriber_count,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

const PLAN_COLUMNS = `
  id,
  name,
  price_stars,
  duration_days,
  perks,
  is_recurring,
  status,
  subscriber_count,
  created_at
`;

export async function getPlans(): Promise<Plan[]> {
  const result = await pool.query<PlanRow>(
    `SELECT ${PLAN_COLUMNS}
     FROM plans
     ORDER BY created_at DESC`,
  );

  return result.rows.map(mapPlan);
}

export async function createPlan(
  input: PlanInput,
  adminUserId: string,
): Promise<Plan> {
  const result = await pool.query<PlanRow>(
    `INSERT INTO plans (
      name,
      price_stars,
      duration_days,
      perks,
      is_recurring,
      status,
      created_by
    )
    VALUES ($1, $2, $3, $4, $5, 'active', $6)
    RETURNING ${PLAN_COLUMNS}`,
    [
      input.name.trim(),
      input.priceStars,
      input.durationDays,
      JSON.stringify(input.perks),
      input.isRecurring,
      adminUserId,
    ],
  );

  return mapPlan(result.rows[0]);
}

export async function updatePlan(
  planId: string,
  input: PlanInput,
): Promise<Plan | null> {
  const result = await pool.query<PlanRow>(
    `UPDATE plans
     SET
       name = $2,
       price_stars = $3,
       duration_days = $4,
       perks = $5,
       is_recurring = $6,
       updated_at = NOW()
     WHERE id = $1
     RETURNING ${PLAN_COLUMNS}`,
    [
      planId,
      input.name.trim(),
      input.priceStars,
      input.durationDays,
      JSON.stringify(input.perks),
      input.isRecurring,
    ],
  );

  return result.rows[0] ? mapPlan(result.rows[0]) : null;
}

export async function duplicatePlan(
  planId: string,
  adminUserId: string,
): Promise<Plan | null> {
  const result = await pool.query<PlanRow>(
    `INSERT INTO plans (
      name,
      price_stars,
      duration_days,
      perks,
      is_recurring,
      status,
      subscriber_count,
      created_by
    )
    SELECT
      name || ' (Copy)',
      price_stars,
      duration_days,
      perks,
      is_recurring,
      'paused',
      0,
      $2
    FROM plans
    WHERE id = $1
    RETURNING ${PLAN_COLUMNS}`,
    [planId, adminUserId],
  );

  return result.rows[0] ? mapPlan(result.rows[0]) : null;
}

export async function togglePlanStatus(
  planId: string,
): Promise<Plan | null> {
  const result = await pool.query<PlanRow>(
    `UPDATE plans
     SET
       status = CASE
         WHEN status = 'active' THEN 'paused'
         ELSE 'active'
       END,
       updated_at = NOW()
     WHERE id = $1
     RETURNING ${PLAN_COLUMNS}`,
    [planId],
  );

  return result.rows[0] ? mapPlan(result.rows[0]) : null;
}

export type DeletePlanResult =
  | { success: true }
  | { success: false; reason: 'not_found' | 'in_use' };

export async function deletePlan(
  planId: string,
): Promise<DeletePlanResult> {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const plan = await client.query(
      `SELECT id FROM plans WHERE id = $1 FOR UPDATE`,
      [planId],
    );

    if (plan.rowCount === 0) {
      await client.query('ROLLBACK');
      return { success: false, reason: 'not_found' };
    }

    const references = await client.query<{ count: string }>(
      `SELECT (
        (SELECT COUNT(*) FROM subscriptions WHERE plan_id = $1) +
        (SELECT COUNT(*) FROM invoices WHERE plan_id = $1) +
        (SELECT COUNT(*) FROM payments WHERE plan_id = $1)
      )::text AS count`,
      [planId],
    );

    if (Number(references.rows[0].count) > 0) {
      await client.query('ROLLBACK');
      return { success: false, reason: 'in_use' };
    }

    await client.query(
      `DELETE FROM plans WHERE id = $1`,
      [planId],
    );

    await client.query('COMMIT');

    return { success: true };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
