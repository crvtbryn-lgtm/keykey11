import type { Metadata } from 'next';
import Link from 'next/link';
import {
  AlertIcon,
  GithubIcon,
  LockIcon,
  ShieldIcon,
  TerminalIcon,
  XIcon,
  ZapIcon,
} from '@/components/icons';
import { GITHUB_URL, SITE_NAME } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About',
  description:
    'How KeyForge works: client-side Web Crypto generation, stateless Edge API, zero storage, zero logging, and the honest limits of a free key generator.',
};

const NOT_DONE = [
  {
    title: 'No storage',
    body: 'There is no database, no Redis, no S3 bucket, no filesystem writes. Generated keys exist only in the HTTP response and, in the UI, in your browser memory until you close or refresh the tab.',
  },
  {
    title: 'No key logging',
    body: 'Application code never logs keys, requests or response bodies. Standard infrastructure logs kept by the hosting platform (for example request metadata) are outside the app’s control — see the honest notes below.',
  },
  {
    title: 'No accounts or auth',
    body: 'Nothing to sign up for, no sessions, no API keys, no email collection. The UI and all four API endpoints are public and stateless.',
  },
  {
    title: 'No cookies, ads or trackers',
    body: 'No analytics scripts, no advertising pixels, no third-party fonts or CDNs. The page loads only its own assets and sets no cookies.',
  },
];

const STACK = [
  ['Framework', 'Next.js 14 (App Router)'],
  ['UI', 'React 18 + Tailwind CSS'],
  ['Language', 'TypeScript (strict)'],
  ['Randomness', 'Web Crypto API (CSPRNG)'],
  ['API runtime', 'Vercel Edge Runtime'],
  ['Storage', 'None'],
  ['Environment variables', 'None'],
  ['License', 'MIT'],
];

const HONEST_NOTES = [
  'The generator protects against weak randomness and accidental key reuse, not against a compromised device. Malware, a malicious browser extension or someone reading your screen can still see the keys you generate.',
  'API responses are sent over HTTPS on Vercel, but GET parameters (including prefix and charset) can appear in client-side history, proxy logs or network debugging tools. Never put an existing secret key into a request — the API only creates new random values.',
  'The JSON download includes a seed field. It is a random 32-bit session identifier, not a PRNG seed that can reproduce the keys. Keys come from the operating system CSPRNG and cannot be recovered from that value.',
  'Entropy depends on the alphabet. A 32-character custom charset gives about 160 bits for 32 characters; a 4-character charset gives only 64 bits. The entropy meter in the UI uses the real unique charset size.',
  'UUID v4 contains 122 random bits (6 bits are fixed for version and variant). 32-bit seeds are suitable for build/layout shuffling, not for encryption or authentication.',
  'XOR secret sharing here is N-of-N: every share is required to reconstruct the key, and any proper subset reveals nothing. Losing one share loses the key. It is not a threshold scheme such as Shamir secret sharing.',
  'The API has no built-in rate limiting and no SLA. It runs on Vercel’s free tier, which applies its own platform quotas. If you need guarantees, self-host the same code or put your own rate limiter in front.',
  'This is a small open-source utility, not an audited security product or a hardware-backed key management system.',
];

export default function AboutPage() {
  return (
    <div className="about-page mx-auto max-w-6xl px-4 pb-10 pt-10 sm:px-6">
      <header className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/60 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">
          <ShieldIcon className="h-3.5 w-3.5 text-cyan-300" />
          About {SITE_NAME}
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
          A key generator that stays out of your way
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-400 sm:text-base">
          {SITE_NAME} is a minimalist web service that generates cryptographic keys and helper
          values for Lua/Luau obfuscators. It has a fast browser UI, four REST endpoints, and
          deliberately nothing else: no database, no accounts, no cookies, no analytics, no stored
          keys.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          {/* What it is */}
          <section className="rounded-2xl border border-slate-800/90 bg-ink-850/70 p-5 shadow-panel sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">What it is</h2>
            <div className="mt-3 space-y-3 text-sm leading-7 text-slate-300">
              <p>
                The web UI creates keys locally in your browser: hex, Base64, Base64URL, printable
                ASCII, UUID v4, custom charsets, XOR key shares, ChaCha20 key/nonce pairs and
                32-bit seeds. Generated values can be copied, downloaded as <code>.txt</code>, or
                exported as <code>.json</code> with metadata.
              </p>
              <p>
                The Edge API exposes the same formats as JSON for scripts, CI jobs and tools. It
                generates fresh random values on every request and returns them with{' '}
                <code>Cache-Control: no-store</code> and open CORS headers.
              </p>
              <p>
                There is no full obfuscator here — {SITE_NAME} is only the key-generation companion
                for tools that need random keys, nonces, shares or seeds.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/"
                className="inline-flex h-10 items-center justify-center rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 shadow-[0_10px_30px_-12px_rgba(34,211,238,0.75)] transition-colors hover:bg-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950"
              >
                Open generator
              </Link>
              <Link
                href="/docs"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-700 px-4 text-sm text-slate-200 transition-colors hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                Read API docs
              </Link>
            </div>
          </section>

          {/* What it never does */}
          <section>
            <h2 className="text-lg font-semibold tracking-tight text-slate-50">
              What it does <span className="text-rose-300">not</span> do
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Privacy here is a property of the architecture, not a policy promise.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {NOT_DONE.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-800/90 bg-ink-850/60 p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-rose-400/10 text-rose-300 ring-1 ring-inset ring-rose-400/20">
                      <XIcon className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="text-sm font-semibold text-slate-100">{item.title}</h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* How generation works */}
          <section className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-800/90 bg-ink-850/70 p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
                  <LockIcon className="h-4 w-4" />
                </span>
                <h2 className="text-base font-semibold tracking-tight text-slate-50">
                  Client-side generation
                </h2>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
                <li>
                  <strong className="text-slate-200">Browser CSPRNG.</strong> Bytes come from{' '}
                  <code>crypto.getRandomValues(new Uint8Array(n))</code>; UUID v4 uses{' '}
                  <code>crypto.randomUUID()</code> with a <code>getRandomValues</code> fallback.
                  <code> Math.random()</code> is never used anywhere in the project.
                </li>
                <li>
                  <strong className="text-slate-200">Unbiased alphabets.</strong> ASCII and custom
                  characters are picked with rejection sampling, so there is no modulo bias.
                </li>
                <li>
                  <strong className="text-slate-200">Local-only.</strong> The generator UI makes no
                  network requests with your settings or keys. Copying uses the Clipboard API;
                  downloads are created from in-memory Blob URLs.
                </li>
                <li>
                  <strong className="text-slate-200">No deterministic seed.</strong> Keys cannot be
                  replayed from the session id in the JSON metadata — that value is only a random
                  label.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800/90 bg-ink-850/70 p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
                  <TerminalIcon className="h-4 w-4" />
                </span>
                <h2 className="text-base font-semibold tracking-tight text-slate-50">
                  Server-side generation (Edge)
                </h2>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-400">
                <li>
                  <strong className="text-slate-200">Vercel Edge Runtime.</strong> Each API route
                  uses <code>export const runtime = &apos;edge&apos;</code> and Web Crypto{' '}
                  <code>crypto.getRandomValues()</code> — no Node-only modules, no cold database
                  connections.
                </li>
                <li>
                  <strong className="text-slate-200">Stateless.</strong> Nothing is written between
                  requests. The server does not log requests or keys, and there are no environment
                  variables to configure.
                </li>
                <li>
                  <strong className="text-slate-200">Safe response headers.</strong>{' '}
                  <code>Cache-Control: no-store</code>, <code>Access-Control-Allow-Origin: *</code>{' '}
                  and <code>X-Content-Type-Options: nosniff</code> on every API response.
                </li>
                <li>
                  <strong className="text-slate-200">Only for programmatic use.</strong> The API
                  exists for scripts and tools that explicitly call it; the UI itself never calls
                  it.
                </li>
              </ul>
            </div>
          </section>

          {/* Honest limitations */}
          <section className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.035] p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300 ring-1 ring-inset ring-amber-400/20">
                <AlertIcon className="h-4 w-4" />
              </span>
              <h2 className="text-lg font-semibold tracking-tight text-slate-50">
                Honest limitations
              </h2>
            </div>
            <ul className="mt-4 space-y-2.5">
              {HONEST_NOTES.map((note) => (
                <li key={note} className="flex gap-2.5 text-xs leading-relaxed text-slate-300">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-300/80" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Open source */}
          <section className="rounded-2xl border border-slate-800/90 bg-ink-850/70 p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-800 text-slate-200 ring-1 ring-inset ring-slate-700">
                    <GithubIcon className="h-4 w-4" />
                  </span>
                  <h2 className="text-lg font-semibold tracking-tight text-slate-50">
                    Open source
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  The full source — Next.js app, key generation library, Edge API routes and tests
                  — is on GitHub under the MIT license. Clone it, audit it, or deploy your own copy
                  to Vercel in one click. There are no hidden services or environment variables.
                </p>
              </div>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 text-sm text-slate-200 transition-colors hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
              >
                <GithubIcon className="h-4 w-4" />
                View source on GitHub
              </a>
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-800/90 bg-ink-850/70 p-5 shadow-panel">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              <ZapIcon className="h-3.5 w-3.5 text-cyan-300" />
              At a glance
            </div>
            <dl className="mt-4 space-y-3">
              {STACK.map(([label, value]) => (
                <div key={label} className="border-b border-slate-800/70 pb-3 last:border-b-0 last:pb-0">
                  <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-[13px] text-slate-200">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.05] p-5">
            <p className="text-sm font-semibold text-slate-100">Quick links</p>
            <ul className="mt-3 space-y-2 text-[13px]">
              <li>
                <Link href="/" className="text-cyan-300 transition-colors hover:text-cyan-200">
                  → Key generator
                </Link>
              </li>
              <li>
                <Link href="/docs#api" className="text-cyan-300 transition-colors hover:text-cyan-200">
                  → REST API reference
                </Link>
              </li>
              <li>
                <Link href="/docs#lua" className="text-cyan-300 transition-colors hover:text-cyan-200">
                  → Lua snippets
                </Link>
              </li>
              <li>
                <Link href="/docs#shares" className="text-cyan-300 transition-colors hover:text-cyan-200">
                  → XOR secret sharing
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
