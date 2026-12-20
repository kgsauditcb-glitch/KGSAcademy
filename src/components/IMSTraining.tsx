
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const BROCHURE = '/images/upcomingtraining.jpeg';
const ISO_BROCHURE = '/images/iso42001training.jpeg';

// ==========================================
// IMS TRAINING POPUP (EXISTING)
// ==========================================

export function IMSTrainingPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem('ims-popup-closed')) return;

    const timer = setTimeout(() => setVisible(true), 700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!visible) return;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
    };
  }, [visible]);

  function closePopup() {
    sessionStorage.setItem('ims-popup-closed', 'true');
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3">
      <div className="relative max-h-[95vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-3 shadow-2xl">

        <button
          onClick={closePopup}
          className="absolute right-5 top-5 z-10 rounded-full bg-black px-3 py-1 text-2xl text-white"
          aria-label="Close popup"
        >
          ×
        </button>

        <img
          src={BROCHURE}
          alt="KGS Academy Integrated Management Systems Training"
          className="mx-auto h-auto max-h-[78vh] w-full object-contain"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 p-3">
          <p className="font-bold text-blue-950">
            26–28 January 2027
          </p>

          <Link
            href="/enquiry"
            onClick={closePopup}
            className="rounded-xl bg-orange-700 px-6 py-3 font-bold text-white"
          >
            Enquire Now
          </Link>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// IMS TRAINING CARD (EXISTING)
// ==========================================

export function IMSTrainingCard() {
  const [imageOpen, setImageOpen] = useState(false);

  useEffect(() => {
    if (!imageOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setImageOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [imageOpen]);

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-lg">
        <div className="grid items-center gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_260px] lg:gap-8">

          <div className="order-2 lg:order-1">
            <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-green-800">
              Upcoming Training
            </span>

            <h2 className="mt-4 text-2xl font-black leading-tight text-blue-950 sm:text-3xl">
              Integrated Management Systems
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Quality, Environment and Occupational Health & Safety.
              Learn how to integrate three management systems into
              one effective approach.
            </p>

            <div className="mt-5">
              <p className="text-xs font-semibold text-gray-500">
                TRAINING DATES
              </p>
              <p className="mt-1 font-bold text-blue-950">
                26 – 28 January 2027
              </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg bg-blue-100 px-3 py-2 text-xs font-bold text-blue-900">
                ISO 9001
              </span>
              <span className="rounded-lg bg-green-100 px-3 py-2 text-xs font-bold text-green-900">
                ISO 14001
              </span>
              <span className="rounded-lg bg-cyan-100 px-3 py-2 text-xs font-bold text-cyan-900">
                ISO 45001
              </span>
            </div>

            <Link
              href="/enquiry"
              className="mt-6 inline-flex rounded-lg bg-blue-950 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
            >
              Enquire Now →
            </Link>
          </div>

          <div className="order-1 lg:order-2">
            <button
              type="button"
              onClick={() => setImageOpen(true)}
              className="group relative block w-full cursor-zoom-in"
              aria-label="Open full-size training brochure"
            >
              <img
                src={BROCHURE}
                alt="Integrated Management Systems Training Brochure"
                className="mx-auto max-h-[380px] w-auto max-w-full rounded-lg shadow-md transition duration-300 group-hover:scale-[1.02]"
              />

              <span className="absolute bottom-3 right-3 rounded-lg bg-blue-950/90 px-3 py-2 text-xs font-bold text-white">
                ⌕ Click to enlarge
              </span>
            </button>
          </div>

        </div>
      </section>

      {imageOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 p-3 sm:p-6"
          onClick={() => setImageOpen(false)}
          role="presentation"
        >
          <button
            type="button"
            onClick={() => setImageOpen(false)}
            aria-label="Close brochure preview"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-3xl font-bold text-black shadow-lg hover:bg-gray-200"
          >
            ×
          </button>

          <img
            src={BROCHURE}
            alt="Full-size Integrated Management Systems Training Brochure"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[94vh] max-w-full cursor-zoom-in rounded-md object-contain"
          />
        </div>
      )}
    </>
  );
}

// ==========================================
// ISO 42001 TRAINING CARD (NEW)
// ==========================================

export function ISO42001TrainingCard() {
  const [imageOpen, setImageOpen] = useState(false);

  useEffect(() => {
    if (!imageOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setImageOpen(false);
    }

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [imageOpen]);

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-lg">
        <div className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-10">

          <div className="order-2 lg:order-1">
            <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-green-800">
              Upcoming Training
            </span>

            <h2 className="mt-4 text-2xl font-black leading-tight text-blue-950 sm:text-3xl">
              ISO 42001:2023
            </h2>

            <p className="mt-2 font-semibold text-blue-800">
              Artificial Intelligence Management Systems
            </p>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              Build a responsible AI future with confidence.
              Learn AI risk assessment, transparency, accountability,
              ethical AI practices and continuous improvement.
            </p>

            <div className="mt-5">
              <p className="text-xs font-semibold text-gray-500">
                AVAILABLE TRAINING DATES
              </p>

              <div className="mt-2 space-y-2">
                <p className="font-bold text-blue-950">
                  23 – 24 January 2027
                </p>
                <p className="font-bold text-blue-950">
                  30 – 31 January 2027
                </p>
                <p className="font-bold text-blue-950">
                  6 February 2027
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-lg bg-blue-100 px-3 py-2 text-xs font-bold text-blue-900">
                Responsible AI
              </span>
              <span className="rounded-lg bg-green-100 px-3 py-2 text-xs font-bold text-green-900">
                AI Risk Management
              </span>
              <span className="rounded-lg bg-cyan-100 px-3 py-2 text-xs font-bold text-cyan-900">
                AI Ethics
              </span>
            </div>

            <Link
              href="/enquiry"
              className="mt-6 inline-flex rounded-lg bg-blue-950 px-6 py-3 text-sm font-bold text-white hover:bg-blue-800"
            >
              Enquire Now →
            </Link>
          </div>

       <div className="order-1 flex items-center justify-center lg:order-2">
  <button
    type="button"
    onClick={() => setImageOpen(true)}
    className="group relative block w-full max-w-[440px] cursor-zoom-in overflow-hidden rounded-xl"
    aria-label="Open full-size ISO 42001 training brochure"
  >
    <img
      src={ISO_BROCHURE}
      alt="ISO 42001:2023 Artificial Intelligence Management Systems Training Brochure"
      className="block h-auto w-full rounded-xl object-contain shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
    />

    <span className="absolute bottom-3 right-3 rounded-lg bg-blue-950/95 px-4 py-2 text-sm font-bold text-white shadow-lg">
      ⌕ Click to enlarge
    </span>
  </button>
</div>

        </div>
      </section>

      {imageOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 p-3 sm:p-6"
          onClick={() => setImageOpen(false)}
          role="presentation"
        >
          <button
            type="button"
            onClick={() => setImageOpen(false)}
            aria-label="Close brochure preview"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-3xl font-bold text-black shadow-lg hover:bg-gray-200"
          >
            ×
          </button>

          <img
            src={ISO_BROCHURE}
            alt="Full-size ISO 42001:2023 Training Brochure"
            onClick={(event) => event.stopPropagation()}
            className="max-h-[94vh] max-w-full cursor-zoom-in rounded-md object-contain"
          />
        </div>
      )}
    </>
  );
}
