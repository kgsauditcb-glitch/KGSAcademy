import Link from 'next/link';
import type { CourseSession } from '@/types/database';

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function SessionRow({
  session,
  courseTitle,
  courseSlug,
}: {
  session: CourseSession;
  courseTitle?: string | null;
  courseSlug?: string | null;
}) {
  return (
    <div className="flex items-center gap-3 border-b border-(--border) py-4 last:border-0 sm:gap-4">
      <div className="w-16 shrink-0 text-xs font-extrabold text-(--text-secondary) sm:w-24 sm:text-sm">
        {formatDate(session.start_date)}
      </div>
      <div className="min-w-0 flex-1">
        {courseSlug ? (
          <Link href={`/courses/${courseSlug}`} className="font-bold hover:text-(--accent)">
            {courseTitle}
          </Link>
        ) : (
          <p className="font-bold">{courseTitle}</p>
        )}
        <p className="mt-0.5 text-sm text-(--text-secondary)">
          {session.location ?? 'TBA'}
          {session.start_time && ` • ${session.start_time.slice(0, 5)}`}
          {session.capacity != null && ` • ${session.seats_filled}/${session.capacity} seats`}
        </p>
      </div>
      <span className="rounded-full bg-(--bg-subtle) px-3 py-1 text-xs font-bold capitalize text-(--text-secondary)">
        {session.status}
      </span>
    </div>
  );
}
