'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GithubIcon, KeyIcon } from '@/components/icons';
import { GITHUB_URL } from '@/lib/site';
import { cn } from '@/lib/cn';

const NAV = [
  { href: '/', label: 'Generator' },
  { href: '/docs', label: 'Docs' },
  { href: '/about', label: 'About' },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-ink-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
          aria-label="KeyForge home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-sky-500 text-slate-950 shadow-[0_8px_24px_-8px_rgba(34,211,238,0.8)] transition-transform group-hover:scale-105">
            <KeyIcon className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-slate-50">
            Key<span className="text-cyan-300">Forge</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-0.5 sm:gap-1">
          {NAV.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors sm:px-3 sm:text-sm',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  active
                    ? 'bg-cyan-400/10 text-cyan-200'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100',
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="KeyForge on GitHub"
            className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm text-slate-400 transition-colors hover:bg-slate-800/60 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 sm:px-2.5"
          >
            <GithubIcon className="h-4 w-4" />
            <span className="hidden md:inline">GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
