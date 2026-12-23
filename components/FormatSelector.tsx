'use client';

import { FORMAT_META, KEY_FORMATS, type KeyFormat } from '@/lib/formats';
import { cn } from '@/lib/cn';

const GLYPHS: Record<KeyFormat, string> = {
  hex: '0x',
  base64: 'B64',
  base64url: 'URL',
  ascii: 'A-Z',
  uuid: 'UID',
  custom: '#!',
};

export interface FormatSelectorProps {
  value: KeyFormat;
  onChange: (format: KeyFormat) => void;
}

export function FormatSelector({ value, onChange }: FormatSelectorProps) {
  return (
    <div role="group" aria-label="Key format" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {KEY_FORMATS.map((format) => {
        const meta = FORMAT_META[format];
        const active = value === format;
        return (
          <button
            key={format}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(format)}
            className={cn(
              'group rounded-xl border px-3 py-2.5 text-left transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
              active
                ? 'border-cyan-400/60 bg-cyan-400/10 shadow-[0_0_0_1px_rgba(34,211,238,0.2)]'
                : 'border-slate-800 bg-ink-900/60 hover:border-slate-600 hover:bg-slate-800/50',
            )}
          >
            <span
              className={cn(
                'mb-1.5 inline-flex h-5 min-w-[2rem] items-center justify-center rounded-md px-1 font-mono text-[10px] font-semibold tracking-wide',
                active ? 'bg-cyan-400/20 text-cyan-200' : 'bg-slate-800 text-slate-400',
              )}
            >
              {GLYPHS[format]}
            </span>
            <span
              className={cn(
                'block text-sm font-medium leading-tight',
                active ? 'text-cyan-50' : 'text-slate-200',
              )}
            >
              {meta.label}
            </span>
            <span className="mt-0.5 block text-[11px] leading-tight text-slate-500">
              {meta.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
