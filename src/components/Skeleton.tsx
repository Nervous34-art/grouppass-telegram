import React from 'react';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[12px] bg-[var(--text)]/8 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading dashboard">
      <Skeleton className="h-24 w-full rounded-[16px]" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-[92px] rounded-[16px]" />
        <Skeleton className="h-[92px] rounded-[16px]" />
        <Skeleton className="h-[92px] rounded-[16px]" />
        <Skeleton className="h-[92px] rounded-[16px]" />
      </div>
      <Skeleton className="h-44 w-full rounded-[16px]" />
      <Skeleton className="h-52 w-full rounded-[16px]" />
    </div>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-label="Loading list">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-[16px]" />
      ))}
    </div>
  );
}
