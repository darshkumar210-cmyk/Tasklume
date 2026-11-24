import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, Loader2, Mail, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

const CONTACT_RECIPIENT_EMAIL = 'darshkumar210@gmail.com';

interface StaticPageProps {
  onNavigate: (path: string) => void;
}

function Breadcrumb({ label, onNavigate }: { label: string; onNavigate: (p: string) => void }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
        className="hover:text-blue-600 dark:hover:text-blue-400"
      >
        Home
      </a>
      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      <span className="font-semibold text-slate-900 dark:text-slate-100">{label}</span>
    </nav>
  );
}

export function AboutPage({ onNavigate }: StaticPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="About Tasklume – Every task. One simple solution."
        description="Learn how Tasklume builds fast, privacy-conscious, browser-based utility tools without installations or accounts."
        path="/about"
      />
      <Breadcrumb label="About" onNavigate={onNavigate} />

      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">About Tasklume</h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-400">
          Every task. One simple solution. Tasklume is a global collection of focused digital utilities engineered to run smoothly in modern browsers without requiring software downloads or user registration.
        </p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Local-first architecture</h2>
          <p>
            All 30 core PDF, image, text, calculator, and developer utilities execute directly on your device using standard browser APIs, Web Workers, and client-side libraries such as pdf-lib, PDF.js, and Papa Parse. Your files are never uploaded to remote queues to merge PDFs, crop images, or validate JSON.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Optional AI assistance</h2>
          <p>
            Our optional AI tools (summarization, writing improvement, email rewriting, paragraph simplification, and task discovery) operate on separate server-side endpoints when configured. If AI keys are unavailable, every single core tool continues functioning seamlessly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Sustainable, respectful web design</h2>
          <p>
            Tasklume avoids fake download buttons, aggressive popups, or misleading compression claims. When we prepare future ad placements, they remain clearly labeled and physically separated from tool upload, processing, and download controls.
          </p>
        </section>
      </div>
    </div>
  );
}

export function ContactPage({ onNavigate }: StaticPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    emailSent: boolean;
    recipient: string;
    lastSubject: string;
    lastMessage: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      let emailSent = false;
      let recipient = CONTACT_RECIPIENT_EMAIL;

      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject,
          message,
        }),
      });
      const rawText = await res.text();
      let data: { error?: string; emailSent?: boolean; recipient?: string } = {};
      if (rawText && !rawText.trim().startsWith('<')) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = {};
        }
      }
      if (!res.ok) {
        throw new Error(data.error || `Could not submit message (HTTP ${res.status}).`);
      }

      emailSent = Boolean(data.emailSent);
      if (typeof data.recipient === 'string' && data.recipient) {
        recipient = data.recipient;
      }

      setSubmittedResult({
        emailSent,
        recipient,
        lastSubject: subject,
        lastMessage: message,
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="Contact Tasklume"
        description="Send bug reports, tool suggestions, or privacy inquiries to the Tasklume team."
        path="/contact"
      />
      <Breadcrumb label="Contact" onNavigate={onNavigate} />

      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Contact us</h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Have a tool suggestion, bug report, or question about how Tasklume processes data? Send us a message below or email{' '}
          <a
            href={`mailto:${CONTACT_RECIPIENT_EMAIL}`}
            className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            {CONTACT_RECIPIENT_EMAIL}
          </a>
          .
        </p>
      </header>

      {submittedResult ? (
        <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-6 space-y-3">
          <div className="flex items-center gap-2.5 text-base font-semibold text-slate-900 dark:text-white">
            <CheckCircle2 className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <span>{submittedResult.emailSent ? `Email sent to ${submittedResult.recipient}` : 'Message received'}</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {submittedResult.emailSent
              ? `Your message was delivered to ${submittedResult.recipient}.`
              : `Your message has been recorded on the server. Email server delivery is not configured yet—you can also open your email app below to send straight to ${submittedResult.recipient}.`}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {!submittedResult.emailSent && (
              <a
                href={`mailto:${submittedResult.recipient}?subject=${encodeURIComponent(`[Tasklume] ${submittedResult.lastSubject}`)}&body=${encodeURIComponent(submittedResult.lastMessage)}`}
                className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                Open Email to {submittedResult.recipient}
              </a>
            )}
            <button
              type="button"
              onClick={() => setSubmittedResult(null)}
              className="inline-flex min-h-[44px] items-center text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Send another message
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Name (optional)
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                placeholder="Your name"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Email (optional, for replies)
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={150}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Subject
            <input
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Tool feedback, bug report, or general inquiry"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Message
            <textarea
              required
              minLength={10}
              maxLength={4000}
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details so we can help..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </label>

          {error && (
            <div role="alert" className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}

export function PrivacyPolicyPage({ onNavigate }: StaticPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="Privacy Policy – Tasklume"
        description="Read how Tasklume handles browser-local file processing, optional server AI requests, and anonymized telemetry."
        path="/privacy-policy"
      />
      <Breadcrumb label="Privacy Policy" onNavigate={onNavigate} />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Privacy Policy</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Effective date: November 2026</p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">1. Browser-based local processing</h2>
          <p>
            All 30 core PDF, image, text, calculator, and developer tools process your inputs strictly inside your browser memory. Files selected for merging, splitting, compressing, cropping, or formatting are never transmitted to or stored on Tasklume servers.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">2. Optional AI tool requests</h2>
          <p>
            When you explicitly submit text to an optional tool under the AI Tools category, that text is transmitted securely to our server-side route and forwarded to the configured AI model provider solely to generate your requested output. We do not archive submitted prompt content or store uploaded documents.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">3. Anonymized usage metrics &amp; contact submissions</h2>
          <p>
            We may record non-identifying tool view and completion counts (tool slug and event type only) to maintain reliability. If you submit a message through our Contact form, only the fields you type are stored for support review.
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage({ onNavigate }: StaticPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="Terms of Service – Tasklume"
        description="Terms governing the use of Tasklume's free online utilities."
        path="/terms"
      />
      <Breadcrumb label="Terms" onNavigate={onNavigate} />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Terms of Service</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Effective date: November 2026</p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">1. Permitted use</h2>
          <p>
            Tasklume tools are provided free of charge for personal, educational, and commercial workflows. You agree not to abuse rate-limited server endpoints, attempt automated scraping of AI routes, or submit unlawful content.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">2. User responsibility</h2>
          <p>
            You retain full ownership and responsibility for any files, documents, images, or text you process using Tasklume. Always retain backups of irreplaceable documents prior to editing or compressing.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">3. Service availability</h2>
          <p>
            Tools are provided on an "as-is" and "as-available" basis. While we test calculations and file transformations thoroughly, Tasklume makes no warranty regarding uninterrupted availability of optional third-party AI providers.
          </p>
        </section>
      </div>
    </div>
  );
}

export function DisclaimerPage({ onNavigate }: StaticPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="Disclaimer – Tasklume"
        description="Accuracy, calculation, and informational disclaimer for Tasklume utilities."
        path="/disclaimer"
      />
      <Breadcrumb label="Disclaimer" onNavigate={onNavigate} />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Disclaimer</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Effective date: November 2026</p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <p>
          All calculators, converters, file utilities, and guides on Tasklume are intended for general productivity and informational purposes. While mathematical and calendar formulas are verified carefully, you should independently confirm outputs used for legal, tax, financial, medical, or regulatory filings.
        </p>
        <p>
          Optional AI-generated summaries and rewrites may occasionally miss subtle context; always review AI-assisted drafts before sending or publishing them.
        </p>
      </div>
    </div>
  );
}

export function CookiesPage({ onNavigate }: StaticPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-8">
      <SeoHead
        title="Cookie & Local Storage Policy – Tasklume"
        description="How Tasklume uses browser localStorage for theme preference and prepares future cookie disclosures."
        path="/cookies"
      />
      <Breadcrumb label="Cookies" onNavigate={onNavigate} />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">Cookies &amp; Local Storage</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Effective date: November 2026</p>
      </header>

      <div className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Essential browser preferences</h2>
          <p>
            Tasklume stores your light or dark theme preference in browser <code className="font-mono text-xs">localStorage</code> under the key <code className="font-mono text-xs">tasklume-theme</code> so the interface remembers your display preference between visits.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Advertising readiness</h2>
          <p>
            Tasklume does not currently serve third-party advertising cookies. If advertising partners (such as Google AdSense) are enabled in the future after review, this page and consent controls will be updated prior to activation.
          </p>
        </section>
      </div>
    </div>
  );
}
