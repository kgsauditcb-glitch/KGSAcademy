export const instant = false;

import { Suspense } from 'react';
import Link from 'next/link';
import { getStandards, isSupabaseConfigured } from '@/lib/data';

export const metadata = { title: 'Standards' };

async function StandardsGrid() {
  const standards = await getStandards();

  if (standards.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-(--border-strong) bg-(--bg-card) p-12 text-center">
        <p className="font-bold text-(--text-secondary)">
          {isSupabaseConfigured() ? 'No standards yet' : 'Connect Supabase to load standards'}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {standards.map((s) => (
        <Link
          key={s.id}
          href={`/courses?standard=${s.slug}`}
          prefetch={false}
          className="rounded-2xl border border-(--border) bg-(--bg-card) p-5 hover:border-orange-400 hover:shadow-sm"
        >
          <p className="font-extrabold">{s.code}</p>
          <p className="mt-1 text-sm text-(--text-secondary)">{s.name}</p>
          {s.description && <p className="mt-2 text-xs text-(--text-secondary)">{s.description}</p>}
        </Link>
      ))}
    </div>
  );
}

export default function StandardsPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <h1 className="text-4xl font-black tracking-tight">Browse by standard</h1>
      <p className="mt-2 text-(--text-secondary)">
        KGS Academy training mapped to the standards professionals actually work with.
      </p>

      <Suspense
        fallback={
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl bg-(--bg-card)"
              />
            ))}
          </div>
        }
      >
        <StandardsGrid />
      </Suspense>
    </div>
  );
}
