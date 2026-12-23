'use client';

import { useCallback, useEffect, useState } from 'react';
import { CodeBlock } from '@/components/CodeBlock';
import { CopyButton } from '@/components/CopyButton';
import { Button } from '@/components/ui/button';
import { AlertIcon, DiceIcon, RefreshIcon } from '@/components/icons';
import { type SeedResult, generateSeed } from '@/lib/keygen';
import { luaSeedSnippet } from '@/lib/lua';

export function SeedTab() {
  const [seed, setSeed] = useState<SeedResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runGenerate = useCallback(() => {
    try {
      setSeed(generateSeed());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Seed generation failed.');
    }
  }, []);

  useEffect(() => {
    runGenerate();
  }, [runGenerate]);

  const snippet = seed ? luaSeedSnippet(seed.seed) : '';

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      {/* Controls */}
      <div className="space-y-5 rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
            <DiceIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">32-bit PRNG / build seed</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              A uniformly random unsigned 32-bit integer for layout shuffles, opcode permutations
              and reproducible build IDs.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-slate-800 bg-ink-950/50 px-3 py-2.5">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Range
            </dt>
            <dd className="mt-1 font-mono text-slate-100">0 … 4294967295</dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-ink-950/50 px-3 py-2.5">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Entropy
            </dt>
            <dd className="mt-1 font-mono text-slate-100">32 bits</dd>
          </div>
        </dl>

        <Button variant="primary" size="lg" className="w-full" onClick={runGenerate}>
          <RefreshIcon className="h-4 w-4" />
          Generate seed
        </Button>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs leading-relaxed text-rose-200"
          >
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="rounded-xl border border-slate-800 bg-ink-950/50 px-3 py-3 text-[11px] leading-relaxed text-slate-500">
          <span className="font-semibold text-slate-400">Good for:</span> build seeds, opcode
          shuffles, non-security randomness.{' '}
          <span className="font-semibold text-slate-400">Not for:</span> encryption keys or session
          tokens — 32 bits is far too small. Use the Hex or ChaCha20 tools for secrets.
        </div>
      </div>

      {/* Output */}
      <div className="min-w-0 space-y-4">
        <section className="animate-fade-in-up rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Generated seed</h2>
            <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              uint32 · 32 bits
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800/80 bg-ink-950/60 p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Decimal
                </span>
                <CopyButton
                  text={seed ? String(seed.seed) : ''}
                  label="Copy"
                  copiedLabel="Copied!"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[11px]"
                  disabled={!seed}
                />
              </div>
              {seed ? (
                <code className="block break-all font-mono text-lg font-semibold tracking-tight text-slate-50">
                  {seed.seed}
                </code>
              ) : (
                <div className="h-7 w-32 animate-pulse-soft rounded bg-slate-800/80" />
              )}
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-ink-950/60 p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Hexadecimal
                </span>
                <CopyButton
                  text={seed?.hex ?? ''}
                  label="Copy"
                  copiedLabel="Copied!"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-[11px]"
                  disabled={!seed}
                />
              </div>
              {seed ? (
                <code className="block break-all font-mono text-lg font-semibold tracking-tight text-cyan-200">
                  {seed.hex}
                </code>
              ) : (
                <div className="h-7 w-32 animate-pulse-soft rounded bg-slate-800/80" />
              )}
            </div>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
            Generated with <code className="font-mono text-slate-400">crypto.getRandomValues(new Uint32Array(1))</code>{' '}
            in your browser, then zero-padded to 8 hex digits.
          </p>
        </section>

        {seed && (
          <div className="animate-fade-in-up">
            <CodeBlock code={snippet} language="lua" copyLabel="Copy Lua" />
          </div>
        )}
      </div>
    </div>
  );
}
