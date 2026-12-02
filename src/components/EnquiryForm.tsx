
'use client';

import { useState, useEffect, useRef, type FormEvent } from 'react';
import { whatsappChatUrl } from '@/lib/whatsapp';

export interface CourseContext {
  title: string;
  price?: string | null;
  duration_days?: number | null;
  mode?: string | null;
}

export function EnquiryForm({ courseContext }: { courseContext?: CourseContext }) {
  const [status, setStatus] = useState<
    'idle' | 'sending' | 'sent' | 'error'
  >('idle');

  const formRef = useRef<HTMLFormElement>(null);

  function buildWhatsAppMessage(data: Record<string, FormDataEntryValue>) {
    const courseName = courseContext?.title ?? (data.course as string) ?? '';
    const lines = [
      'Hi KGS Academy, I would like to enquire about a course.',
      '',
      `Course: ${courseName || 'Not specified'}`,
    ];
    if (courseContext?.price) lines.push(`Price: ${courseContext.price}`);
    if (courseContext?.duration_days) lines.push(`Duration: ${courseContext.duration_days} days`);
    if (courseContext?.mode) lines.push(`Mode: ${courseContext.mode.replace('_', ' ')}`);
    lines.push(
      '',
      `Name: ${data.name || 'Not provided'}`,
      `Phone: ${data.phone || 'Not provided'}`,
      `Email: ${data.email || 'Not provided'}`,
      `Enquiry Type: ${data.enquiry_type}`,
      '',
      'Message:',
      `${data.message || 'No message provided'}`,
    );
    return lines.join('\n');
  }

  function handleWhatsAppClick() {
    const form = formRef.current;
    if (!form) return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data['bot-field']) return;
    window.open(whatsappChatUrl(buildWhatsAppMessage(data)), '_blank', 'noopener');
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    if (data['bot-field']) return;

    setStatus('sending');

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error('Failed to save enquiry');
      }

      form.reset();
      setStatus('sent');
    } catch (error) {
      console.error('Enquiry submission error:', error);
      setStatus('error');
    }
  }

  useEffect(() => {
    if (status === 'sent') {
      const timer = setTimeout(() => setStatus('idle'), 5000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const input =
    'w-full rounded-lg border border-(--border) bg-(--bg-card) px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-orange-400';

  const label =
    'block text-xs font-bold mb-1.5 text-(--text-secondary)';

  if (status === 'sent') {
    return (
      <div className="rounded-xl bg-emerald-950 border border-emerald-800 p-6 text-center">
        <p className="font-bold text-emerald-300">
          Thank you!
        </p>

        <p className="text-sm text-emerald-300 mt-1">
          Your enquiry has been received. Our team will be in touch shortly.
        </p>

       
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-3">

      {/* Honeypot */}
      <input
        type="text"
        name="bot-field"
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="enq-name">
            Full name
          </label>
          <input
            id="enq-name"
            name="name"
            required
            className={input}
            autoComplete="name"
          />
        </div>

        <div>
          <label className={label} htmlFor="enq-phone">
            Phone
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            className={input}
            autoComplete="tel"
          />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="enq-email">
          Email
        </label>
        <input
          id="enq-email"
          name="email"
          type="email"
          required
          className={input}
          autoComplete="email"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="enq-type">
            Enquiry type
          </label>
          <select
            id="enq-type"
            name="enquiry_type"
            className={input}
            defaultValue="individual"
          >
            <option value="individual">Individual</option>
            <option value="corporate">
              Corporate / group training
            </option>
            <option value="custom_programme">
              Custom programme
            </option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className={label} htmlFor="enq-course">
            Course of interest
          </label>
          <input
            id="enq-course"
            name="course"
            className={input}
            placeholder="e.g. ISO 9001 Lead Auditor"
            defaultValue={courseContext?.title}
          />
        </div>
      </div>

      <div>
        <label className={label} htmlFor="enq-msg">
          Message
        </label>
        <textarea
          id="enq-msg"
          name="message"
          rows={4}
          className={input}
          placeholder="How can we help?"
        />
      </div>

      {status === 'error' && (
        <p className="text-sm text-red-400">
          Sorry, something went wrong. Please try again.
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={status === 'sending'}
          className="flex-1 rounded-lg bg-orange-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-orange-800 disabled:opacity-60"
        >
          {status === 'sending' ? 'Sending…' : 'Send enquiry'}
        </button>
        <button
          type="button"
          onClick={handleWhatsAppClick}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1ebe5b]"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
          </svg>
          WhatsApp
        </button>
      </div>
      <p className="text-xs text-(--text-secondary)">
        Or chat with us directly on WhatsApp — your course details are prefilled.
      </p>
    </form>
  );
}
