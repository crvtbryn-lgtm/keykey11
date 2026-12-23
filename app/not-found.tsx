import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-300">404</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-50 sm:text-3xl">
        This page could not be found
      </h1>
      <p className="mt-3 text-sm leading-7 text-slate-400">
        The link may be outdated, or the key was never forged here. Head back to the generator or
        read the API documentation.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
        >
          Open generator
        </Link>
        <Link
          href="/docs"
          className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-700 px-4 text-sm text-slate-200 transition-colors hover:bg-slate-800/60"
        >
          API docs
        </Link>
      </div>
    </div>
  );
}
