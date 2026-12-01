
export const instant = false;

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SessionRow } from '@/components/SessionRow';
import { EnquiryForm } from '@/components/EnquiryForm';
import { WhatsAppDetails } from '@/components/WhatsAppContext';
import { getCourseBySlug, isSupabaseConfigured } from '@/lib/data';
import { createClient } from '@/lib/supabase/server';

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
  const supabase = await createClient();

const coursePdfs = course.course_content_pdfs ?? [];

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

  {coursePdfs.length > 0 && (
  <section className="mt-8 rounded-2xl border border-(--border) bg-(--bg-card) p-5">
    <div className="mb-5">
      <h2 className="text-xl font-black">
        Course Content & Study Materials
      </h2>

      <p className="mt-1 text-sm text-(--text-secondary)">
        Download the course documents and study materials below.
      </p>
    </div>

    <div className="space-y-3">
      {coursePdfs.map((pdf, index) => {
        const pdfUrl = supabase.storage
          .from('course-materials')
          .getPublicUrl(pdf.path, {
            download: pdf.name || true,
          }).data.publicUrl;

        return (
          <div
            key={pdf.path}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-(--border) bg-(--bg-subtle) p-4"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="shrink-0 rounded-xl bg-red-500/10 p-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-red-400"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M8 13h8M8 17h8" />
                </svg>
              </div>

              <div className="min-w-0">
                <p className="break-words text-sm font-bold">
                  {pdf.name || `Course Document ${index + 1}`}
                </p>

                <p className="mt-1 text-xs text-(--text-secondary)">
                  PDF Document
                </p>
              </div>
            </div>

            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-orange-700 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-orange-800"
            >
              Download PDF
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        );
      })}
    </div>
  </section>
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
