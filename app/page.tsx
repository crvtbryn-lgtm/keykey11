import Link from 'next/link';
import { KeyGenerator } from '@/components/KeyGenerator';
import { ShieldIcon, TerminalIcon, ZapIcon } from '@/components/icons';

const FEATURES = [
  {
    icon: ShieldIcon,
    title: 'Nothing leaves your browser',
    body: 'Every key on this page is generated locally with crypto.getRandomValues() or crypto.randomUUID(). No network request carries your key material.',
  },
  {
    icon: TerminalIcon,
    title: 'Built for obfuscator pipelines',
    body: 'ChaCha20 key + nonce pairs, XOR key shares and uint32 seeds come with copy-ready Lua tables. The REST API returns the same formats as JSON.',
  },
  {
    icon: ZapIcon,
    title: 'Stateless by design',
    body: 'No database, no accounts, no cookies, no analytics. The Edge API runs on Vercel’s free tier and needs zero environment variables.',
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pt-14">
      {/* Hero */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-3 py-1 text-[11px] font-medium text-cyan-200">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300" />
          </span>
          Client-side CSPRNG · Web Crypto API
        </div>

        <h1 className="mt-5 text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
          Cryptographic keys for{' '}
          <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
            Lua &amp; Luau
          </span>{' '}
          obfuscators
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-pretty text-sm leading-7 text-slate-400 sm:text-base">
          Generate hex, Base64, printable ASCII, UUID v4, XOR key shares, ChaCha20 key/nonce pairs
          and 32-bit seeds — instantly in your browser, or programmatically through a small Edge
          REST API.
        </p>

        <dl className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-2 text-left sm:grid-cols-4">
          {[
            ['0', 'keys stored'],
            ['0', 'trackers'],
            ['100%', 'client-side UI'],
            ['4', 'API endpoints'],
          ].map(([value, label]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-800/80 bg-ink-900/50 px-3 py-2 text-center"
            >
              <dt className="sr-only">{label}</dt>
              <dd className="font-mono text-base font-semibold text-slate-100">{value}</dd>
              <dd className="mt-0.5 text-[10px] uppercase tracking-wider text-slate-500">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Generator */}
      <section aria-label="Key generator" className="mt-8 sm:mt-10">
        <KeyGenerator />
      </section>

      <noscript>
        <div className="mt-5 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 text-xs leading-relaxed text-amber-200">
          JavaScript is disabled, so the interactive generator is unavailable. The REST API keeps
          working without JavaScript — see the{' '}
          <Link href="/docs" className="underline underline-offset-4">
            API documentation
          </Link>
          .
        </div>
      </noscript>

      {/* Features */}
      <section aria-label="Why KeyForge" className="mt-12 grid gap-4 md:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-800/80 bg-ink-850/50 p-4 sm:p-5"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-3 text-sm font-semibold text-slate-100">{feature.title}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{feature.body}</p>
            </div>
          );
        })}
      </section>

      <section className="mt-6 flex flex-col items-start justify-between gap-3 rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-cyan-400/[0.07] via-sky-400/[0.04] to-transparent px-4 py-4 sm:flex-row sm:items-center sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Need keys from a script or CI job?</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            Four stateless Edge endpoints, CORS enabled, <code className="font-mono text-slate-300">Cache-Control: no-store</code>.
          </p>
        </div>
        <Link
          href="/docs#api"
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-400/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
        >
          Read API docs →
        </Link>
      </section>
    </div>
  );
}
