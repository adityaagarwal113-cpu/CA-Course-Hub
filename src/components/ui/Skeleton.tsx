import React from 'react';

export const Skeleton: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  ...props
}) => (
  <div
    className={`animate-pulse rounded-xl bg-slate-200/80 ${className}`}
    {...props}
  />
);

export const CourseCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
    <div className="flex items-center space-x-3">
      <Skeleton className="w-12 h-12 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
    <Skeleton className="h-5 w-full rounded-md" />
    <Skeleton className="h-4 w-5/6 rounded-md" />
    <div className="grid grid-cols-2 gap-2 pt-2">
      <Skeleton className="h-6 w-full rounded-lg" />
      <Skeleton className="h-6 w-full rounded-lg" />
    </div>
    <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-9 w-24 rounded-xl" />
    </div>
  </div>
);

export const ComboCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
    <div className="flex justify-between items-center">
      <Skeleton className="h-6 w-1/3 rounded-lg" />
      <Skeleton className="h-6 w-20 rounded-full" />
    </div>
    <Skeleton className="h-6 w-3/4 rounded-md" />
    <div className="space-y-2 py-2">
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/5" />
    </div>
    <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
      <Skeleton className="h-8 w-32" />
      <Skeleton className="h-10 w-28 rounded-xl" />
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3 w-full">
    <Skeleton className="h-10 w-full rounded-xl" />
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={`table-skeleton-row-${i}`} className="h-14 w-full rounded-xl" />
    ))}
  </div>
);
