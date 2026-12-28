import React from 'react';

export function DishCardSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-5 border border-zinc-100 dark:border-zinc-800 shadow-sm flex flex-col items-center text-center animate-pulse">
      <div className="w-16 h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full self-start mb-2" />
      <div className="w-36 h-36 sm:w-40 sm:h-40 my-3 rounded-full bg-orange-50/70 dark:bg-zinc-800" />
      <div className="w-3/4 h-5 bg-zinc-200 dark:bg-zinc-800 rounded-lg mt-2" />
      <div className="mt-4 flex items-center justify-between w-full pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <div className="w-14 h-6 bg-orange-100 dark:bg-zinc-800 rounded-lg" />
        <div className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-zinc-800" />
      </div>
    </div>
  );
}

export function TestimonialCardSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-7 border border-zinc-100 dark:border-zinc-800 shadow-sm flex flex-col justify-between animate-pulse">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="w-4 h-4 rounded bg-amber-100 dark:bg-zinc-800" />
            ))}
          </div>
          <div className="w-5 h-5 rounded bg-orange-100 dark:bg-zinc-800" />
        </div>
        <div className="space-y-2">
          <div className="h-3.5 bg-zinc-100 dark:bg-zinc-800 rounded w-full" />
          <div className="h-3.5 bg-zinc-100 dark:bg-zinc-800 rounded w-11/12" />
          <div className="h-3.5 bg-zinc-100 dark:bg-zinc-800 rounded w-4/5" />
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3.5 bg-zinc-200 dark:bg-zinc-800 rounded w-28" />
          <div className="h-3 bg-zinc-100 dark:bg-zinc-800 rounded w-20" />
        </div>
      </div>
    </div>
  );
}
