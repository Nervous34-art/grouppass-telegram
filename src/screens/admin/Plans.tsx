import React, { useCallback, useEffect, useState } from 'react';
import { Layers, Plus } from 'lucide-react';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { PlanCard } from '../../components/PlanCard';
import { ScreenHeader } from '../../components/ScreenHeader';
import { ListSkeleton } from '../../components/Skeleton';
import * as api from '../../services/api';
import type { Plan } from '../../types';

export interface AdminPlansProps {
  refreshKey: number;
  onCreatePlan: () => void;
  onEditPlan: (planId: string) => void;
  onShowToast: (message: string, tone?: 'default' | 'success' | 'error') => void;
}

export function AdminPlans({
  refreshKey,
  onCreatePlan,
  onEditPlan,
  onShowToast,
}: AdminPlansProps) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [planToDelete, setPlanToDelete] = useState<Plan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPlans();
      setPlans(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load plans.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const handleDuplicate = async (plan: Plan) => {
    try {
      const copy = await api.duplicatePlan(plan.id);
      if (copy) {
        setPlans((prev) => [...prev, copy]);
        onShowToast(`Duplicated "${plan.name}"`, 'success');
      }
    } catch {
      onShowToast('Could not duplicate plan', 'error');
    }
  };

  const handleToggleStatus = async (plan: Plan) => {
    try {
      const updated = await api.togglePlanStatus(plan.id);
      setPlans(updated);
      onShowToast(
        plan.status === 'active'
          ? `Paused "${plan.name}"`
          : `Resumed "${plan.name}"`,
        'success'
      );
    } catch {
      onShowToast('Could not update plan status', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!planToDelete) return;
    setDeleting(true);
    try {
      const updated = await api.deletePlan(planToDelete.id);
      setPlans(updated);
      onShowToast(`Deleted "${planToDelete.name}"`, 'success');
      setPlanToDelete(null);
    } catch {
      onShowToast('Could not delete plan', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="pb-20">
      <ScreenHeader
        title="Plans"
        subtitle={
          !loading && !error
            ? `${plans.length} subscription ${plans.length === 1 ? 'tier' : 'tiers'}`
            : undefined
        }
      />

      <div className="px-4 py-4 space-y-3">
        {loading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : plans.length === 0 ? (
          <EmptyState
            icon={<Layers className="w-6 h-6" aria-hidden="true" />}
            title="No plans yet"
            description="Create a Telegram Stars subscription plan so members can join your group."
            actionLabel="New plan"
            onAction={onCreatePlan}
          />
        ) : (
          plans.map((plan) => (
            <PlanCard
              key={plan.id}
              mode="admin"
              plan={plan}
              onEdit={(p) => onEditPlan(p.id)}
              onDuplicate={handleDuplicate}
              onToggleStatus={handleToggleStatus}
              onDelete={(p) => setPlanToDelete(p)}
            />
          ))
        )}
      </div>

      {!loading && !error && (
        <div
          className="fixed left-0 right-0 z-20 flex justify-center pointer-events-none px-4"
          style={{
            bottom: 'calc(68px + var(--safe-bottom))',
          }}
        >
          <div className="w-full max-w-[480px] pointer-events-auto">
            <Button fullWidth size="lg" onClick={onCreatePlan} className="shadow-lg">
              <Plus className="w-5 h-5" aria-hidden="true" />
              New plan
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(planToDelete)}
        title="Delete plan?"
        body={
          planToDelete
            ? `Delete "${planToDelete.name}"? Existing subscribers keep access until their current period ends.`
            : ''
        }
        confirmLabel="Delete plan"
        loading={deleting}
        onCancel={() => setPlanToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
