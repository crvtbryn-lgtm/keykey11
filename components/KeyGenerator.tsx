'use client';

import { useCallback, useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ChaChaTab } from '@/components/ChaChaTab';
import { FormatSelector } from '@/components/FormatSelector';
import { KeyDisplay } from '@/components/KeyDisplay';
import { KeySharesTab } from '@/components/KeySharesTab';
import { LengthSlider } from '@/components/LengthSlider';
import { SeedTab } from '@/components/SeedTab';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertIcon,
  DiceIcon,
  KeyIcon,
  LayersIcon,
  LockIcon,
  RefreshIcon,
} from '@/components/icons';
import { entropyBits } from '@/lib/entropy';
import {
  CASE_MODES,
  MAX_CHARSET_SIZE,
  type CaseMode,
  type KeyFormat,
  validateCustomCharset,
  validatePrefix,
} from '@/lib/formats';
import { generateKeys, generateSeed } from '@/lib/keygen';
import { cn } from '@/lib/cn';
import type { GeneratedSet } from '@/lib/types';

type TabId = 'generator' | 'shares' | 'chacha' | 'seed';

const TABS: Array<{ id: TabId; label: string; short: string }> = [
  { id: 'generator', label: 'Key Generator', short: 'Generator' },
  { id: 'shares', label: 'Key Shares', short: 'Shares' },
  { id: 'chacha', label: 'ChaCha20 Key', short: 'ChaCha20' },
  { id: 'seed', label: 'Seed', short: 'Seed' },
];

const COUNTS = [1, 5, 10, 50] as const;
const DEFAULT_CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DEFAULT_LENGTH = 32;

const CASE_LABELS: Record<CaseMode, string> = {
  lower: 'lowercase',
  upper: 'UPPERCASE',
  mixed: 'Mixed',
};

function effectiveLength(format: KeyFormat, length: number): number {
  return format === 'uuid' ? 16 : length;
}

interface BuildArgs {
  format: KeyFormat;
  length: number;
  count: number;
  caseMode: CaseMode;
  prefix: string;
  charset: string;
}

function buildGeneratedSet(args: BuildArgs): GeneratedSet {
  const { format, length, count, caseMode, prefix, charset } = args;
  const len = effectiveLength(format, length);
  const custom = format === 'custom' ? charset : undefined;
  const keys = generateKeys(format, len, count, { case: caseMode, prefix, charset: custom });
  return {
    keys,
    format,
    length: len,
    bytes: len,
    count: keys.length,
    caseMode,
    prefix,
    charset: custom,
    entropyBits: entropyBits(format, len, { charset: custom, caseMode }),
    seed: generateSeed().hex,
    generatedAt: new Date().toISOString(),
  };
}

export function KeyGenerator() {
  const [tab, setTab] = useState<TabId>('generator');

  const [format, setFormat] = useState<KeyFormat>('hex');
  const [length, setLength] = useState(DEFAULT_LENGTH);
  const [count, setCount] = useState<number>(1);
  const [caseMode, setCaseMode] = useState<CaseMode>('lower');
  const [prefix, setPrefix] = useState('');
  const [charset, setCharset] = useState(DEFAULT_CHARSET);

  const [result, setResult] = useState<GeneratedSet | null>(null);
  const [error, setError] = useState<string | null>(null);

  const charsetCheck = validateCustomCharset(charset);
  const prefixError = validatePrefix(prefix);
  const customInvalid = format === 'custom' && !charsetCheck.ok;

  const runGenerate = useCallback(() => {
    const currentCharsetCheck = validateCustomCharset(charset);
    if (format === 'custom' && !currentCharsetCheck.ok) {
      setError(currentCharsetCheck.error ?? 'Invalid custom charset.');
      return;
    }
    const pErr = validatePrefix(prefix);
    if (pErr) {
      setError(pErr);
      return;
    }
    try {
      setResult(
        buildGeneratedSet({ format, length, count, caseMode, prefix, charset }),
      );
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Key generation failed.');
    }
  }, [format, length, count, caseMode, prefix, charset]);

  // Generate a first key right after hydration so SSR and client markup match.
  useEffect(() => {
    try {
      setResult(
        buildGeneratedSet({
          format: 'hex',
          length: DEFAULT_LENGTH,
          count: 1,
          caseMode: 'lower',
          prefix: '',
          charset: DEFAULT_CHARSET,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Key generation failed.');
    }
  }, []);

  const caseRelevant = format === 'hex' || format === 'ascii';
  const stale =
    result !== null &&
    (result.format !== format ||
      result.count !== count ||
      result.prefix !== prefix ||
      result.charset !== (format === 'custom' ? charset : undefined) ||
      (format !== 'uuid' && result.length !== length) ||
      (caseRelevant && result.caseMode !== caseMode));

  const unitLabel =
    format === 'hex' || format === 'base64' || format === 'base64url'
      ? 'bytes'
      : format === 'uuid'
        ? 'bytes'
        : 'chars';

  const activeIndex = TABS.findIndex((t) => t.id === tab);

  function handleTabKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowRight') nextIndex = (activeIndex + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') nextIndex = (activeIndex - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    const next = TABS[nextIndex].id;
    setTab(next);
    requestAnimationFrame(() => document.getElementById(`tab-${next}`)?.focus());
  }

  return (
    <div>
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="KeyForge tools"
        onKeyDown={handleTabKeyDown}
        className="flex flex-wrap gap-1 rounded-2xl border border-slate-800/90 bg-ink-900/70 p-1.5 shadow-panel"
      >
        {TABS.map((t) => {
          const active = t.id === tab;
          const Icon =
            t.id === 'generator'
              ? KeyIcon
              : t.id === 'shares'
                ? LayersIcon
                : t.id === 'chacha'
                  ? LockIcon
                  : DiceIcon;
          return (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                'min-w-[7.5rem]',
                active
                  ? 'bg-cyan-400/15 text-cyan-100 shadow-[inset_0_0_0_1px_rgba(34,211,238,0.35)]'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200',
              )}
            >
              <Icon className={cn('h-4 w-4', active ? 'text-cyan-300' : 'text-slate-500')} />
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      <div
        id={`panel-${tab}`}
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="mt-5"
      >
        {tab === 'generator' && (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
            {/* Controls */}
            <div className="space-y-5 rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5">
              <div>
                <Label>Format</Label>
                <FormatSelector
                  value={format}
                  onChange={(next) => {
                    setFormat(next);
                    setError(null);
                  }}
                />
              </div>

              {format === 'custom' && (
                <div>
                  <Label htmlFor="custom-charset">Custom charset</Label>
                  <Input
                    id="custom-charset"
                    value={charset}
                    onChange={(e) => {
                      setCharset(e.target.value);
                      setError(null);
                    }}
                    placeholder="e.g. ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
                    maxLength={MAX_CHARSET_SIZE * 2}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    className="font-mono text-[13px]"
                    aria-invalid={!charsetCheck.ok}
                    aria-describedby="custom-charset-help"
                  />
                  <p
                    id="custom-charset-help"
                    className={cn(
                      'mt-2 text-[11px] leading-relaxed',
                      charsetCheck.ok ? 'text-slate-500' : 'text-rose-300',
                    )}
                  >
                    {charsetCheck.ok
                      ? `${charsetCheck.chars.length} unique characters · ${Math.log2(charsetCheck.chars.length).toFixed(2)} bits per character · length counts characters`
                      : charsetCheck.error}
                  </p>
                </div>
              )}

              <LengthSlider
                value={length}
                onChange={(v) => {
                  setLength(v);
                  setError(null);
                }}
                unitLabel={unitLabel}
                disabled={format === 'uuid'}
              />

              <div>
                <Label>Keys at once</Label>
                <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Number of keys">
                  {COUNTS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={count === c}
                      onClick={() => setCount(c)}
                      className={cn(
                        'h-9 rounded-lg border font-mono text-xs transition-colors',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                        count === c
                          ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                          : 'border-slate-800 bg-ink-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200',
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {caseRelevant && (
                <div>
                  <Label>
                    Case {format === 'hex' ? '· hex digits' : '· ASCII charset'}
                  </Label>
                  <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Letter case">
                    {CASE_MODES.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        aria-pressed={caseMode === mode}
                        onClick={() => setCaseMode(mode)}
                        className={cn(
                          'h-9 rounded-lg border px-2 text-xs transition-colors',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                          caseMode === mode
                            ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                            : 'border-slate-800 bg-ink-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200',
                        )}
                      >
                        {CASE_LABELS[mode]}
                      </button>
                    ))}
                  </div>
                  {format === 'ascii' && (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                      Printable ASCII letters, digits and symbols{' '}
                      <span className="font-mono text-slate-400">!@#$%^&amp;*()-_=+[]{};:,.?</span>.
                    </p>
                  )}
                </div>
              )}

              <div>
                <Label htmlFor="key-prefix">Prefix (optional)</Label>
                <Input
                  id="key-prefix"
                  value={prefix}
                  onChange={(e) => {
                    setPrefix(e.target.value);
                    setError(null);
                  }}
                  placeholder="LGH_"
                  maxLength={64}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="font-mono text-[13px]"
                  aria-invalid={Boolean(prefixError)}
                />
                <p
                  className={cn(
                    'mt-2 text-[11px] leading-relaxed',
                    prefixError ? 'text-rose-300' : 'text-slate-500',
                  )}
                >
                  {prefixError ?? 'Prepended as-is to every key. A public prefix does not add entropy.'}
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2.5 text-xs leading-relaxed text-rose-200"
                >
                  <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                onClick={runGenerate}
                disabled={customInvalid || Boolean(prefixError)}
              >
                <RefreshIcon className="h-4 w-4" />
                Generate
              </Button>
            </div>

            {/* Output */}
            <div className="min-w-0">
              {result ? (
                <KeyDisplay result={result} stale={stale} />
              ) : (
                <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-ink-850/40 p-8 text-center">
                  <KeyIcon className="h-8 w-8 text-slate-600" />
                  <p className="mt-3 text-sm font-medium text-slate-300">
                    Your keys will appear here
                  </p>
                  <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                    Choose a format and press Generate. Keys are created locally with the Web Crypto
                    API.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'shares' && <KeySharesTab />}
        {tab === 'chacha' && <ChaChaTab />}
        {tab === 'seed' && <SeedTab />}
      </div>
    </div>
  );
}
