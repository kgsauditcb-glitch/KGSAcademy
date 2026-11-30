
export const instant = false;

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SessionRow } from '@/components/SessionRow';
import { EnquiryForm } from '@/components/EnquiryForm';
import { WhatsAppDetails } from '@/components/WhatsAppContext';
import { getCourseBySlug, isSupabaseConfigured } from '@/lib/data';

export async function generateMetadata({ params }: PageProps<'/courses/[slug]'>) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  return { title: course?.title ?? 'Course' };
}

function formatPrice(value: number | null, currency: string) {
  if (value == null) return null;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function CourseDetailPage({ params }: PageProps<'/courses/[slug]'>) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);

  if (!course) {
    if (!isSupabaseConfigured()) {
      return (
        <div className="mx-auto max-w-3xl px-6 py-24 text-center">
          <h1 className="text-3xl font-black">Course not found</h1>
          <p className="mt-3 text-(--text-secondary)">
            Supabase is not configured yet — copy .env.example to .env.local and apply the migration.
          </p>
          <Link href="/courses" className="mt-6 inline-block font-bold text-(--text-secondary) hover:text-(--accent-chip) hover:underline">
            ← Back to courses
          </Link>
        </div>
      );
    }
    notFound();
  }

  const sessions = (course.course_sessions ?? [])
    .filter((s) => s.status !== 'cancelled')
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  const currency = course.currency_code || 'INR';
  const price = formatPrice(course.price_inr, currency);
  const mrp = formatPrice(course.mrp_inr, currency);

  return (
    <div className="mx-auto max-w-6xl px-6 py-14">
      <WhatsAppDetails
        text={[
          `Course: ${course.title}`,
          course.standards ? `Standard: ${course.standards.code}` : null,
          price ? `Price: ${price}` : 'Price: On request',
          course.duration_days ? `Duration: ${course.duration_days} days` : null,
          `Mode: ${course.mode.replace('_', ' ')}`,
          course.certificate ? 'Certificate included' : null,
        ]
          .filter(Boolean)
          .join('\n')}
      />
      <Link href="/courses" className="text-sm font-bold text-(--text-secondary) hover:text-(--accent-chip) hover:underline">
        ← All courses
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.4fr_.8fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            {course.standards && (
              <span className="rounded-md bg-(--accent-soft) px-2 py-1 text-xs font-extrabold text-(--accent-chip)">
                {course.standards.code}
              </span>
            )}
            {course.categories && (
              <span className="rounded-md bg-(--bg-subtle) px-2 py-1 text-xs font-extrabold text-(--text-secondary)">
                {course.categories.name}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-4xl font-black tracking-tight">{course.title}</h1>

          {course.summary && <p className="mt-3 text-lg text-(--text-secondary)">{course.summary}</p>}

          {course.description && (
            <p className="mt-6 whitespace-pre-line text-(--text-secondary)">{course.description}</p>
          )}

          <h2 className="mt-10 text-2xl font-black">Upcoming sessions</h2>

          <div className="mt-4 rounded-2xl border border-(--border) bg-(--bg-card) px-6">
            {sessions.length === 0 ? (
              <p className="py-8 text-sm text-(--text-secondary)">No sessions scheduled yet.</p>
            ) : (
              sessions.map((s) => <SessionRow key={s.id} session={s} />)
            )}
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-(--border) bg-(--bg-card) p-6 lg:sticky lg:top-24">
          <div className="text-2xl font-black">
            {course.on_demand ? (
              <span className="text-(--accent)">Price on Request</span>
            ) : price ? (
              price
            ) : (
              'Enquire for pricing'
            )}

            {!course.on_demand && mrp && mrp !== price && (
              <span className="ml-2 text-base font-medium text-(--text-secondary) line-through">
                {mrp}
              </span>
            )}
          </div>

          <ul className="mt-4 space-y-2 text-sm text-(--text-secondary)">
            {course.duration_days && <li>Duration: <b>{course.duration_days} days</b></li>}
            <li>Mode: <b className="capitalize">{course.mode.replace('_', ' ')}</b></li>
            {course.certificate && <li>Certificate included</li>}
          </ul>

          <div className="mt-6 border-t border-(--border) pt-6">
            <h3 className="font-bold">Interested?</h3>
            <div className="mt-3">
              <EnquiryForm
                courseContext={{
                  title: course.title,
                  price: course.on_demand ? 'On request' : price,
                  duration_days: course.duration_days,
                  mode: course.mode,
                }}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
