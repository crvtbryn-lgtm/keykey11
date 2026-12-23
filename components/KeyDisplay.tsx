'use client';

import { CopyButton } from '@/components/CopyButton';
import { Button } from '@/components/ui/button';
import { DownloadIcon, LayersIcon } from '@/components/icons';
import { FORMAT_META } from '@/lib/formats';
import {
  entropyPercent,
  rateEntropy,
} from '@/lib/entropy';
import { cn } from '@/lib/cn';
import type { GeneratedSet } from '@/lib/types';

export interface KeyDisplayProps {
  result: GeneratedSet;
  stale?: boolean;
}

function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function fileStamp(iso: string): string {
  return iso.replace(/[:.]/g, '-').replace('T', '_').slice(0, 19);
}

function buildMetadata(result: GeneratedSet) {
  const meta: Record<string, unknown> = {
    generator: 'KeyForge',
    format: result.format,
    length: result.length,
    bytes: result.bytes,
    count: result.count,
  };
  if (result.format === 'hex' || result.format === 'ascii') meta.case = result.caseMode;
  if (result.prefix) meta.prefix = result.prefix;
  if (result.format === 'custom' && result.charset) meta.charset = result.charset;
  meta.entropy_bits = Math.round(result.entropyBits);
  meta.seed = result.seed;
  meta.seed_note =
    'Random session identifier. Keys are produced by Web Crypto CSPRNG and are not derived from it.';
  meta.generated_at = result.generatedAt;
  meta.keys = result.keys;
  return meta;
}

export function KeyDisplay({ result, stale = false }: KeyDisplayProps) {
  const bits = Math.round(result.entropyBits);
  const rating = rateEntropy(bits);
  const percent = entropyPercent(bits);
  const meta = FORMAT_META[result.format];
  const allText = result.keys.join('\n');
  const baseName = `keyforge-${result.format}-${result.count}x${result.bytes}${result.format === 'ascii' || result.format === 'custom' ? 'c' : 'b'}-${fileStamp(result.generatedAt)}`;

  function handleTextDownload() {
    downloadFile(`${baseName}.txt`, `${allText}\n`, 'text/plain;charset=utf-8');
  }

  function handleJsonDownload() {
    downloadFile(
      `${baseName}.json`,
      JSON.stringify(buildMetadata(result), null, 2) + '\n',
      'application/json;charset=utf-8',
    );
  }

  return (
    <section
      aria-label="Generated keys"
      className="animate-fade-in-up rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Generated keys</h2>
            <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              {result.format} · {result.count}
            </span>
            {stale && (
              <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                Settings changed — press Generate
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            {meta.label} ·{' '}
            {result.format === 'uuid'
              ? '36 chars'
              : `${result.bytes} ${meta.lengthUnit === 'chars' ? 'chars' : 'bytes'}`}
            {result.prefix ? ` · prefix "${result.prefix}"` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CopyButton
            text={allText}
            label="Copy all"
            copiedLabel="Copied all!"
            variant="primary"
            size="sm"
            disabled={result.keys.length === 0}
          />
          <Button variant="outline" size="sm" onClick={handleTextDownload}>
            <DownloadIcon className="h-3.5 w-3.5" />
            .txt
          </Button>
          <Button variant="outline" size="sm" onClick={handleJsonDownload}>
            <DownloadIcon className="h-3.5 w-3.5" />
            .json
          </Button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-800/80 bg-ink-950/60 p-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
              Entropy
            </span>
            <span className="font-mono text-sm font-semibold text-slate-100">
              ≈ {bits} bits
            </span>
          </div>
          <span className={cn('text-xs font-semibold', rating.textClass)}>{rating.label}</span>
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={256}
          aria-valuenow={Math.min(256, bits)}
          aria-label="Entropy in bits"
        >
          <div
            className={cn('h-full rounded-full transition-[width] duration-300', rating.barClass)}
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[11px] text-slate-500">
          <span>{rating.description}</span>
          <span className="font-mono text-slate-600">
            session id {result.seed}
          </span>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-slate-800/80">
        <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/50 px-3 py-2">
          <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
            <LayersIcon className="h-3.5 w-3.5" />
            {result.keys.length === 1 ? '1 key' : `${result.keys.length} keys`}
          </div>
          <span className="hidden font-mono text-[10px] text-slate-600 sm:inline">
            generated locally · Web Crypto API
          </span>
        </div>
        <ol className="max-h-[420px] divide-y divide-slate-800/70 overflow-y-auto">
          {result.keys.map((key, index) => (
            <li
              key={`${index}-${key.slice(0, 16)}`}
              className="group flex items-start gap-3 px-3 py-2.5 transition-colors hover:bg-slate-800/25"
            >
              <span className="mt-0.5 w-6 shrink-0 select-none text-right font-mono text-[11px] tabular-nums text-slate-600">
                {index + 1}
              </span>
              <code className="min-w-0 flex-1 break-all font-mono text-[12.5px] leading-relaxed text-slate-100">
                {key}
              </code>
              <CopyButton
                text={key}
                label={`Copy key ${index + 1}`}
                copiedLabel="Copied!"
                hideLabel
                variant="ghost"
                size="sm"
                className="h-7 w-7 shrink-0 p-0 opacity-70 group-hover:opacity-100"
              />
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
        Keys were generated in your browser with <code className="font-mono text-slate-400">crypto.getRandomValues</code>{' '}
        and never left this device. The session id is a random label, not a seed the keys can be
        replayed from.
      </p>
    </section>
  );
}
