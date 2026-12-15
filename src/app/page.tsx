export const instant = false;

import Link from 'next/link';
import { CourseCard } from '@/components/CourseCard';
import { SessionRow } from '@/components/SessionRow';
import { EnquiryForm } from '@/components/EnquiryForm';
import { HeroCarousel } from '@/components/HeroCarousel';
import { IMSTrainingCard } from '@/components/IMSTraining';
import { connection } from 'next/server';
import {
  getFeaturedCourses,
  getUpcomingSessions,
  getStandards,
  getActiveOffers,
  offerForCourse,
  offerBadgeLabel,
  isSupabaseConfigured,
} from '@/lib/data';

export default async function Home() {
  
  await connection();

  const [courses, sessions, standards, offers] = await Promise.all([
    getFeaturedCourses(),
    getUpcomingSessions(5),
    getStandards(),
    getActiveOffers(),
  ]);

  const bannerOffers = offers.filter((o) => o.banner_text);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-blue-950 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/training.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950/95 via-blue-950/85 to-blue-900/75" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-6 py-20 lg:grid-cols-[1.2fr_.8fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-200">
              Professional learning • Live & classroom
            </p>
            <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
              Find the right course. At the right time.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Auditor and management-system training from KGS Academy — ISO 9001,
              ISO 14001, ISO 45001, ESG and more.
            </p>
            <form
  action="/courses"
  method="GET"
  className="mt-8 flex max-w-xl gap-2 rounded-2xl bg-white/15 p-1.5"
>
  <input
    type="search"
    name="q"
    placeholder="What do you want to learn? e.g. Internal Audit, ISO 9001, ESG…"
    className="min-w-0 flex-1 rounded-xl bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-white/60"
  />

  <button
    type="submit"
    className="shrink-0 rounded-xl bg-orange-700 px-5 py-3 text-sm font-bold text-white hover:bg-orange-800"
  >
    Explore courses
  </button>
</form>
          </div>
          <HeroCarousel
            slides={[
              {
                key: 'glance',
                title: 'Academy at a glance',
                subtitle: 'Live catalogue and upcoming sessions',
                content: (
                  <div className="divide-y divide-white/10">
                    <Link
                      href="#featured-courses"
                      className="flex justify-between py-3 transition hover:text-orange-200"
                    >
                      <span>Courses & programmes</span>
                      <b className="text-orange-200">{courses.length || '—'}</b>
                    </Link>
                    <Link
                      href="#upcoming-sessions"
                      className="flex justify-between py-3 transition hover:text-orange-200"
                    >
                      <span>Upcoming sessions</span>
                      <b className="text-orange-200">{sessions.length || '—'}</b>
                    </Link>
                    <Link
                      href="#standards"
                      className="flex justify-between py-3 transition hover:text-orange-200"
                    >
                      <span>Standards covered</span>
                      <b className="text-orange-200">{standards.length || '—'}</b>
                    </Link>
                    <div className="flex justify-between py-3">
                      <span>Delivery modes</span>
                      <b>Classroom • Live Online</b>
                    </div>
                  </div>
                ),
              },
              {
                key: 'why',
                title: 'Why learn with KGS',
                subtitle: 'Built for working professionals',
                content: (
                  <ul className="space-y-2.5">
                    {[
                      'Certified expert trainers with 10+ years audit experience',
                      'HRDC-claimable and Exemplar Global recognised courses',
                      'Real-world case studies from industry',
                      'Post-training follow-up projects for teams',
                    ].map((item) => (
                      <li key={item} className="flex gap-2.5">
                        <span className="mt-0.5 text-orange-300">✓</span>
                        <span className="text-white/80">{item}</span>
                      </li>
                    ))}
                  </ul>
                ),
              },
              {
                key: 'modes',
                title: 'Flexible delivery',
                subtitle: 'Learn your way',
                content: (
                  <ul className="space-y-2.5">
                    {[
                      ['Classroom', 'Instructor-led sessions at our training centres'],
                      ['Live online', 'Interactive virtual classrooms via Zoom / Teams'],
                      ['In-house', 'Custom programmes delivered at your premises'],
                      ['Weekend batches', 'Sat & Sun options for busy professionals'],
                    ].map(([mode, desc]) => (
                      <li key={mode} className="flex justify-between gap-4 py-1.5">
                        <b className="shrink-0 text-orange-200">{mode}</b>
                        <span className="text-right text-white/70">{desc}</span>
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        </div>
      </section>

      {/* Promo banner strip */}
      {bannerOffers.length > 0 && (
        <section className="border-b border-(--border) bg-(--bg-card)">
          <div className="mx-auto flex max-w-6xl gap-4 overflow-x-auto px-6 py-4">
            {bannerOffers.map((o) => (
              <div
                key={o.id}
                className="flex shrink-0 items-center gap-4 rounded-2xl bg-gradient-to-r from-orange-700 to-amber-600 px-5 py-3 text-white shadow-sm"
              >
                <span className="text-2xl font-black">{offerBadgeLabel(o)}</span>
                <div className="text-sm">
                  <p className="font-bold leading-tight">{o.banner_text}</p>
                  {o.ends_at && (
                    <p className="text-xs text-orange-100">
                      Valid till {new Date(o.ends_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Who we are */}
      <section className="relative overflow-hidden border-b border-(--border) bg-(--bg-card)">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-600">
              A brief introduction
            </p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">Who we are</h2>
            <div className="mt-5 space-y-4 text-(--text-secondary)">
              <p>
                We specialize in delivering high-impact training programs in ISO 9001
                and Integrated Management Systems. With certified trainers,
                HRDC-claimable courses, and real-world examples, we prepare
                professionals and organizations for success in quality, safety, and
                environmental compliance.
              </p>
              <p>
                Our value-added service includes the integration of industry
                experience in delivering courses, with many case studies and
                follow-up post-training projects for some trainings — ensuring
                effectiveness as well as value contribution to your organization.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {['Certified trainers', 'HRDC-claimable', 'Case-study driven', 'Post-training support'].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-(--border) bg-(--bg-page) px-3.5 py-1.5 text-xs font-bold text-(--text-secondary)"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/training.jpg"
              alt="KGS Academy training session"
              className="h-72 w-full rounded-3xl object-cover lg:h-96"
            />
            <div className="absolute -bottom-5 left-5 rounded-2xl border border-(--border) bg-(--bg-card) px-5 py-4 shadow-lg">
              <p className="text-2xl font-black text-orange-600">20+</p>
              <p className="text-xs font-bold text-(--text-secondary)">years of audit & training expertise</p>
            </div>
          </div>
        </div>
      </section>

      {/* Industries we serve */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-600">
            Industries we serve
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight">
            Training built for your sector
          </h2>
          <p className="mt-2 max-w-2xl text-(--text-secondary)">
            Certified and recognized programmes for quality, environmental, and
            occupational health &amp; safety management systems across industries.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {INDUSTRIES.map((ind) => (
            <div
              key={ind.title}
              className="rounded-2xl border border-(--border) bg-(--bg-card) p-5 transition hover:border-orange-400 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--accent-soft) text-sm font-black text-(--accent-chip)">
                {ind.short}
              </div>
              <h3 className="mt-3 font-bold">{ind.title}</h3>
              <p className="mt-1 text-sm text-(--text-secondary)">{ind.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Today's sessions */}
      <section
  id='upcoming-sessions'
  className="mx-auto max-w-6xl px-6 py-16"
>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tight">What&apos;s happening</h2>
            <p className="mt-1 text-(--text-secondary)">Upcoming sessions across the academy.</p>
          </div>
          <Link href="/calendar" className="text-sm font-bold text-(--text-secondary) hover:text-(--accent) hover:underline">
            View full calendar →
          </Link>
        </div>
        <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
          {/* Featured IMS Training */}
<div className="mb-6">
  <IMSTrainingCard />
</div>
          {sessions.length === 0 ? (
            <EmptyState
              title={isSupabaseConfigured() ? 'No upcoming sessions' : 'Connect Supabase to load live data'}
              hint={isSupabaseConfigured() ? 'Check back soon or browse all courses.' : 'Copy .env.example to .env.local and run the migration.'}
            />
          ) : (
            sessions.map((s) => (
              <SessionRow
                key={s.id}
                session={s}
                courseTitle={s.courses?.title}
                courseSlug={s.courses?.slug}
              />
            ))
          )}
        </div>
      </section>

      {/* Featured courses */}
      <section
  id="featured-courses"
  className="mx-auto max-w-6xl px-6 pb-16 scroll-mt-20"
>
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tight">Explore the Academy</h2>
            <p className="mt-1 text-(--text-secondary)">Featured courses from the catalogue.</p>
          </div>
          <Link href="/courses" className="text-sm font-bold text-(--text-secondary) hover:text-(--accent) hover:underline">
            View all courses →
          </Link>
        </div>
        {courses.length === 0 ? (
          <EmptyState
            title={isSupabaseConfigured() ? 'No courses published yet' : 'Connect Supabase to load the catalogue'}
            hint={isSupabaseConfigured() ? undefined : 'Copy .env.example to .env.local, run supabase/migrations, then restart dev.'}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <CourseCard key={c.id} course={c} offer={offerForCourse(offers, c.id)} />
            ))}
          </div>
        )}
      </section>

      {/* Standards */}
      {standards.length > 0 && (
        <section
  id="standards"
  className="border-y border-(--border) bg-(--bg-card) scroll-mt-20"
>
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="text-3xl font-black tracking-tight">Browse by standard</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {standards.map((s) => (
                <Link
                  key={s.id}
                  href={`/courses?standard=${s.slug}`}
                  className="rounded-2xl border border-(--border) p-5 hover:border-orange-400 hover:shadow-sm"
                >
                  <p className="font-extrabold">{s.code}</p>
                  <p className="mt-1 text-sm text-(--text-secondary)">{s.name}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Offers */}
      {offers.length > 0 && (
        <section className="border-t border-(--border) bg-(--bg-card)">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 className="text-3xl font-black tracking-tight">Offers & discounts</h2>
                <p className="mt-1 text-(--text-secondary)">Limited-time deals on courses and workshops.</p>
              </div>
              <Link href="/courses" className="text-sm font-bold text-(--text-secondary) hover:text-(--accent)">
                Browse courses →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {offers.map((o) => (
                <div
                  key={o.id}
                  className="relative overflow-hidden rounded-2xl border border-(--border) bg-(--bg-page) p-6"
                >
                  <div className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-orange-500/15" />
                  <span className="inline-block rounded-full bg-(--accent-soft) px-3 py-1 text-xs font-black text-(--accent-chip)">
                    {offerBadgeLabel(o)}
                  </span>
                  <h3 className="mt-3 text-lg font-bold">{o.title}</h3>
                  {o.description && (
                    <p className="mt-1 text-sm text-(--text-secondary)">{o.description}</p>
                  )}
                  <div className="mt-4 flex items-center justify-between text-xs text-(--text-secondary)">
                    {o.code ? (
                      <span className="rounded-lg border border-dashed border-(--accent) px-2 py-1 font-mono font-bold text-(--accent-chip)">
                        {o.code}
                      </span>
                    ) : (
                      <span>Auto-applied</span>
                    )}
                    {o.ends_at && (
                      <span>
                        Valid till{' '}
                        {new Date(o.ends_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Accreditations */}
      <section className="border-t border-(--border) bg-(--bg-card)">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="text-center text-3xl font-black tracking-tight">
            Our accreditations
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-(--text-secondary)">
            Our courses are certified and recognized by leading international
            accreditation bodies.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-10 sm:gap-16">
            {[1, 2, 3].map((n) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={n}
                src={`/accreditations/accreditation-${n}.png`}
                alt="Accreditation partner logo"
                className="h-36 w-36 rounded-3xl bg-white object-contain p-3 opacity-90 transition hover:scale-105 hover:opacity-100"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Enquiry */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-3xl font-black tracking-tight">Talk to us</h2>
            <p className="mt-3 text-(--text-secondary)">
              Individual enrolment, corporate group training or a custom programme —
              send us an enquiry and we will get back to you.
            </p>
          </div>
          <div className="rounded-2xl border border-(--border) bg-(--bg-card) p-6">
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}

const INDUSTRIES = [
  {
    short: 'M&P',
    title: 'Manufacturing & Production',
    description: 'Quality and safety management systems for production floors and supply chains.',
  },
  {
    short: 'O&G',
    title: 'Oil & Gas',
    description: 'Compliance training for high-risk operational and contractor environments.',
  },
  {
    short: 'C&E',
    title: 'Construction & Engineering',
    description: 'Safety, quality and environmental programmes for project-driven organisations.',
  },
  {
    short: 'H&M',
    title: 'Healthcare & Medical Devices',
    description: 'ISO 13485, MDSAP and EU-MDR regulatory compliance training.',
  },
  {
    short: 'L&W',
    title: 'Logistics & Warehousing',
    description: 'Warehouse safety, GDP and supply-chain quality standards.',
  },
  {
    short: 'F&B',
    title: 'Food & Beverage',
    description: 'Food safety, HACCP and ISO 22000 management-system courses.',
  },
  {
    short: 'E&T',
    title: 'Education & Training Institutions',
    description: 'Capability building for trainers, auditors and quality professionals.',
  },
  {
    short: 'PSG',
    title: 'Public Sector & Government Agencies',
    description: 'Standards-based training for public institutions and agencies.',
  },
];

function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-(--border-strong) p-8 text-center">
      <p className="font-bold text-(--text-secondary)">{title}</p>
      {hint && <p className="mt-1 text-sm text-(--text-secondary)">{hint}</p>}
    </div>
  );
}
