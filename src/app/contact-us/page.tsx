
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Get in touch with KGS Academy.',
};

export default function ContactUsPage() {
  return (
    <div className="min-h-screen bg-(--bg-page) px-5 py-16 text-(--text-primary)">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-orange-500">
            KGS Academy
          </p>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Contact Us
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-(--text-secondary)">
            Have questions about our training programmes, courses, or
            corporate training? Get in touch with our team.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
            <h2 className="mb-6 text-xl font-bold">Email Us</h2>

            <div className="space-y-5">
              <div>
                <p className="mb-1 text-sm text-(--text-secondary)">
                  General Enquiries
                </p>
                <a
                  href="mailto:admin@kgscert.com"
                  className="font-semibold text-orange-500 hover:underline"
                >
                  admin@kgscert.com
                </a>
              </div>

              <div>
                <p className="mb-1 text-sm text-(--text-secondary)">
                  Operations
                </p>
                <a
                  href="mailto:operation@kgscert.com"
                  className="font-semibold text-orange-500 hover:underline"
                >
                  operation@kgscert.com
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8">
            <h2 className="mb-6 text-xl font-bold">Call Us</h2>

            <div className="space-y-5">
              <div>
                <p className="mb-1 text-sm text-(--text-secondary)">
                  Malaysia
                </p>
                <a
                  href="tel:+60164441190"
                  className="font-semibold text-orange-500 hover:underline"
                >
                  +60 16-4441190
                </a>
              </div>

              <div>
                <p className="mb-1 text-sm text-(--text-secondary)">
                  Rest of the World
                </p>
                <a
                  href="tel:+918178322479"
                  className="font-semibold text-orange-500 hover:underline"
                >
                  +91 8178322479
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center">
          <h2 className="text-xl font-bold">Looking for Training?</h2>
          <p className="mt-3 text-sm leading-7 text-(--text-secondary)">
            Explore our training programmes or send us an enquiry
            to discuss your learning requirements.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/courses"
              className="rounded-lg bg-orange-700 px-6 py-3 text-sm font-bold text-white hover:bg-orange-800"
            >
              Explore Courses
            </Link>

            <Link
              href="/enquiry"
              className="rounded-lg border border-orange-500 px-6 py-3 text-sm font-bold text-orange-500 hover:bg-orange-500/10"
            >
              Send an Enquiry
            </Link>
          </div>
        </div>

        <div className="mt-10">
          <Link href="/" className="text-sm font-semibold text-orange-500 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
