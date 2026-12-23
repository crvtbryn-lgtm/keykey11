import Link from 'next/link';
import { GithubIcon } from '@/components/icons';
import { GITHUB_URL } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-slate-800/70 bg-ink-950/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-medium text-slate-400">
            KeyForge — cryptographic key generator for Lua &amp; Luau obfuscators.
          </p>
          <p className="mt-1">No accounts · No cookies · No trackers · No stored keys</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/" className="transition-colors hover:text-slate-200">
            Generator
          </Link>
          <Link href="/docs" className="transition-colors hover:text-slate-200">
            Docs
          </Link>
          <Link href="/docs#api" className="transition-colors hover:text-slate-200">
            API
          </Link>
          <Link href="/about" className="transition-colors hover:text-slate-200">
            About
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-200"
          >
            <GithubIcon className="h-3.5 w-3.5" />
            Source
          </a>
        </div>
      </div>
    </footer>
  );
}
