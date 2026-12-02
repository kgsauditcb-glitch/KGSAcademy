
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { CourseWithRelations } from '@/lib/data';
import { offerBadgeLabel, offerDiscount } from '@/lib/data';
import type { Offer } from '@/types/database';

function formatPrice(value: number | null, currency: string) {
  if (value == null) return null;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export async function CourseCard({
  course,
  offer,
}: {
  course: CourseWithRelations;
  offer?: Offer | null;
}) {
  const currency = course.currency_code || 'INR';

  const price = formatPrice(course.price_inr, currency);
  const mrp = formatPrice(course.mrp_inr, currency);

  const finalPrice =
    offer && course.price_inr != null
      ? formatPrice(
          Math.max(0, course.price_inr - offerDiscount(offer, course.price_inr)),
          currency,
        )
      : price;

  const coursePdfs = course.course_content_pdfs ?? [];

  const supabase = coursePdfs.length > 0
    ? await createClient()
    : null;

  return (
    <div className="group overflow-hidden rounded-2xl border border-(--border) bg-(--bg-card) shadow-sm transition hover:shadow-md">

      {/* Course Thumbnail */}
      <Link href={`/courses/${course.slug}`}>
        <div className="relative h-32 overflow-hidden">
          {course.thumbnail_url ? (
            <img
              src={course.thumbnail_url}
              alt={course.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-end bg-gradient-to-br from-orange-900 to-amber-900 p-4">
              <span className="text-xs font-extrabold uppercase tracking-wide text-(--accent-chip)">
                {course.categories?.name ?? 'Course'}
                {course.featured && ' • Featured'}
              </span>
            </div>
          )}

          {offer && !course.on_demand && (
            <span className="absolute right-3 top-3 rounded-full bg-orange-500 px-2.5 py-1 text-[11px] font-black uppercase tracking-wide text-white shadow">
              {offerBadgeLabel(offer)}
            </span>
          )}

          {course.thumbnail_url && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-8">
              <span className="text-xs font-extrabold uppercase tracking-wide text-white">
                {course.categories?.name ?? 'Course'}
                {course.featured && ' • Featured'}
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Course Details */}
      <div className="p-5">
        <span className="inline-block rounded-md bg-(--accent-soft) px-2 py-1 text-[11px] font-extrabold text-(--accent-chip)">
          {course.standards?.code ?? course.mode.replace('_', ' ')}
        </span>

        <Link href={`/courses/${course.slug}`}>
          <h3 className="mt-2 text-lg font-bold leading-snug group-hover:text-(--accent-chip)">
            {course.title}
          </h3>
        </Link>

        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-(--text-secondary)">
          {course.duration_days && <span>{course.duration_days} days</span>}
          <span className="capitalize">{course.mode.replace('_', ' ')}</span>
          {course.certificate && <span>Certificate</span>}
        </div>

       
       


        {/* Price */}
        {course.on_demand ? (
          <div className="mt-4 font-extrabold text-(--accent)">
            Price on Request
          </div>
        ) : finalPrice ? (
          <div className="mt-4 font-extrabold">
            {finalPrice}

            {mrp && (
              <span className="ml-2 text-sm font-medium text-(--text-secondary) line-through">
                {mrp}
              </span>
            )}

            {offer?.code && (
              <span className="ml-2 rounded bg-(--bg-subtle) px-1.5 py-0.5 text-[10px] font-bold text-(--text-secondary)">
                {offer.code}
              </span>
            )}
          </div>
        ) : null}

         {/* Course Materials */}
        {coursePdfs.length > 0 && supabase && (
          <div className="mt-4 border-t border-(--border) pt-3">
            <p className="mb-2 text-xs font-bold text-(--text-secondary)">
              Course Materials
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {coursePdfs.map((pdf, index) => {
                const pdfUrl = supabase.storage
                  .from('course-materials')
                  .getPublicUrl(pdf.path, {
                    download: pdf.name || true,
                  }).data.publicUrl;

                return (
                  <a
                    key={pdf.path}
                    href={pdfUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-(--accent-chip) transition hover:underline"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <path d="M14 2v6h6" />
                      <path d="M8 13h8M8 17h5" />
                    </svg>

                    {pdf.name || `Document ${index + 1}`}
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
