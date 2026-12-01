
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'KGS Academy Privacy Policy',
};

const sections = [
  {
    title: '1. Information We Collect',
    content: 'We may collect the following types of personal information:',
    points: [
      'Contact Information: Name, email address, phone number, company name, and postal address.',
      'Course Registration Details: Selected training programmes, payment information, and enrolment records.',
      'Communications: Copies of your inquiries, feedback, or support requests.',
      'Technical Data: IP address, browser type, device information, and website usage data (via cookies and analytics tools).',
    ],
  },
  {
    title: '2. How We Use Your Information',
    content: 'We use your personal information to:',
    points: [
      'Provide and manage our training programmes and related services.',
      'Process course registrations and payments.',
      'Respond to your inquiries and provide customer support.',
      'Send important updates, including course changes, schedules, and policy updates.',
      'Improve our website, services, and customer experience.',
      'Comply with applicable laws and regulations.',
    ],
  },
  {
    title: '3. Sharing Your Information',
    content: 'We do not sell or rent your personal information to third parties. We may share your information only with:',
    points: [
      'Service Providers who help us deliver our courses, process payments, or host our website.',
      'Regulatory or Certification Bodies for accreditation or compliance purposes.',
      'Legal Authorities when required by law.',
    ],
  },
  {
    title: '4. Data Storage & Security',
    content: 'Your personal data is stored securely and retained only as long as necessary for the purposes described above. We implement reasonable technical and organisational measures to protect your information from unauthorised access, loss, misuse, or disclosure.',
  },
  {
    title: '5. International Data Transfers',
    content: 'As we operate globally, your information may be transferred to and processed in countries outside of your home country. We ensure such transfers comply with applicable data protection laws.',
  },
  {
    title: '6. Cookies & Tracking Technologies',
    content: 'Our website uses cookies and analytics tools to improve performance and personalise your experience. You may disable cookies in your browser settings, though this may affect website functionality.',
  },
  {
    title: '7. Your Rights',
    content: 'Depending on your location, you may have the right to:',
    points: [
      'Access, update, or delete your personal data.',
      'Object to or restrict certain types of processing.',
      'Withdraw consent where applicable.',
      'Request a copy of the information we hold about you.',
    ],
    extra: 'To exercise your rights, please contact us using the details below.',
  },
  {
    title: '8. Contact Us',
    content: 'If you have any questions about this Privacy Policy or our data practices, please contact us at:',
  },
  {
    title: '9. Changes to This Policy',
    content: 'We may update this Privacy Policy from time to time. Any changes will be posted on this page with the updated effective date.',
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-(--bg-page) px-5 py-16 text-(--text-primary)">
      <div className="mx-auto max-w-4xl">
        <div className="mb-10">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-orange-500">
            KGS Academy
          </p>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-5 text-base leading-8 text-(--text-secondary)">
            KGS Academy (“we”, “our”, or “us”) is committed to protecting
            your privacy and safeguarding your personal information.
            This Privacy Policy explains how we collect, use, and protect
            the information you provide when you visit our website, use
            our services, or communicate with us.
          </p>
        </div>

        <div className="space-y-8">
          {sections.map((section) => (
            <section
              key={section.title}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8"
            >
              <h2 className="mb-4 text-xl font-bold text-orange-500">
                {section.title}
              </h2>
              <p className="text-sm leading-7 text-(--text-secondary)">
                {section.content}
              </p>

              {section.points && (
                <ul className="mt-4 list-disc space-y-3 pl-6 text-sm leading-7 text-(--text-secondary)">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              )}

              {section.extra && (
                <p className="mt-4 text-sm leading-7 text-(--text-secondary)">
                  {section.extra}
                </p>
              )}

              {section.title === '8. Contact Us' && (
                <div className="mt-4 space-y-2 text-sm leading-7 text-(--text-secondary)">
                  <p>
                    Email:{' '}
                    <a href="mailto:admin@kgscert.com" className="text-orange-500 hover:underline">
                      admin@kgscert.com
                    </a>
                    {' | '}
                    <a href="mailto:operation@kgscert.com" className="text-orange-500 hover:underline">
                      operation@kgscert.com
                    </a>
                  </p>
                  <p>Malaysia: +60 16-4441190</p>
                  <p>Rest of the World: +91 8178322479</p>
                  <p>
                    Website:{' '}
                    <a href="https://kgsacademy.org" target="_blank" rel="noopener noreferrer" className="text-orange-500 hover:underline">
                      kgsacademy.org
                    </a>
                  </p>
                </div>
              )}
            </section>
          ))}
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
