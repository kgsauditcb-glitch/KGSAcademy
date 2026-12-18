import { Suspense } from 'react';
import { SessionViews } from '@/components/SessionViews';
import { getUpcomingSessions, isSupabaseConfigured } from '@/lib/data';

export const instant = false;

export const metadata = {
  title: 'Course Calendar',
};

async function CalendarSessions() {
  const sessions = await getUpcomingSessions(50);
  const configured = isSupabaseConfigured();

  if (!configured) {
    return (
      <div className="mt-8 rounded-2xl border border-(--border) bg-(--bg-card) p-12 text-center">
        <p className="font-bold text-(--text-secondary)">
          Connect Supabase to load the calendar
        </p>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Copy .env.example to .env.local and apply
          supabase/migrations/0001_init.sql.
        </p>
      </div>
    );
  }

  return (
    <Suspense
      fallback={
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-(--bg-card)" />
      }
    >
      <SessionViews sessions={sessions} />
    </Suspense>
  );
}

export default function CalendarPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
        Course Calendar
      </h1>

      <p className="mt-2 text-sm text-(--text-secondary) sm:text-base">
        All upcoming sessions across the academy.
      </p>

      <Suspense
        fallback={
          <div className="mt-8 h-64 animate-pulse rounded-2xl bg-(--bg-card)" />
        }
      >
        <CalendarSessions />
      </Suspense>
    </div>
  );
}
