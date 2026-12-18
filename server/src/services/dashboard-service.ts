
import { pool } from '../config/database.js';

export interface DashboardStats {
  totalUsers: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
  activePlans: number;
  totalRevenueStars: number;
  pendingPayments: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const result = await pool.query<{
    total_users: string;
    active_subscriptions: string;
    expired_subscriptions: string;
    active_plans: string;
    total_revenue_stars: string;
    pending_payments: string;
  }>(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE is_blocked = false)
        AS total_users,

      (SELECT COUNT(*)
       FROM subscriptions
       WHERE status = 'active'
         AND expires_at > NOW())
        AS active_subscriptions,

      (SELECT COUNT(*)
       FROM subscriptions
       WHERE status = 'expired'
          OR (status = 'active' AND expires_at <= NOW()))
        AS expired_subscriptions,

      (SELECT COUNT(*)
       FROM plans
       WHERE status = 'active')
        AS active_plans,

      (SELECT COALESCE(SUM(amount_stars), 0)
       FROM payments
       WHERE status = 'paid')
        AS total_revenue_stars,

      (SELECT COUNT(*)
       FROM payments
       WHERE status = 'pending')
        AS pending_payments
  `);

  const row = result.rows[0];

  return {
    totalUsers: Number(row.total_users),
    activeSubscriptions: Number(row.active_subscriptions),
    expiredSubscriptions: Number(row.expired_subscriptions),
    activePlans: Number(row.active_plans),
    totalRevenueStars: Number(row.total_revenue_stars),
    pendingPayments: Number(row.pending_payments),
  };
}
