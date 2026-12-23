'use client';

import { useCallback, useEffect, useState } from 'react';
import { CopyButton } from '@/components/CopyButton';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { AlertIcon, CheckIcon, LayersIcon, RefreshIcon, ShieldIcon, XIcon } from '@/components/icons';
import { xorHexShares } from '@/lib/formats';
import { generateShares } from '@/lib/keygen';
import { cn } from '@/lib/cn';

const SHARE_LENGTHS = [16, 32, 48, 64] as const;
const MIN_SHARES = 2;
const MAX_SHARES = 16;

interface SharesState {
  target: string;
  shares: string[];
  seed: string;
  count: number;
  byteLength: number;
  generatedAt: string;
}

interface VerifyState {
  valid: boolean;
  xorResult: string;
  checkedAt: string;
}

function makeSharesState(count: number, byteLength: number): SharesState {
  const res = generateShares(count, byteLength);
  return {
    target: res.target,
    shares: res.shares,
    seed: res.seed,
    count,
    byteLength,
    generatedAt: new Date().toISOString(),
  };
}

export function KeySharesTab() {
  const [shareCount, setShareCount] = useState(5);
  const [shareLength, setShareLength] = useState(32);
  const [state, setState] = useState<SharesState | null>(null);
  const [verify, setVerify] = useState<VerifyState | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runGenerate = useCallback((count: number, byteLength: number) => {
    try {
      setState(makeSharesState(count, byteLength));
      setVerify(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Share generation failed.');
    }
  }, []);

  useEffect(() => {
    runGenerate(5, 32);
  }, [runGenerate]);

  const stale =
    state !== null && (state.count !== shareCount || state.byteLength !== shareLength);

  function handleVerify() {
    if (!state) return;
    const check = xorHexShares(state.shares);
    if (!check.ok) {
      setError(check.error ?? 'Verification failed.');
      setVerify(null);
      return;
    }
    setVerify({
      valid: check.xorResult.toLowerCase() === state.target.toLowerCase(),
      xorResult: check.xorResult,
      checkedAt: new Date().toISOString(),
    });
    setError(null);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      {/* Controls */}
      <div className="space-y-5 rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
            <ShieldIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">XOR secret sharing</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Split a key into shares that XOR back into the original. Every share looks random on
              its own: fewer than all shares reveal nothing about the target.
            </p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <Label className="mb-0">Number of shares</Label>
            <span className="font-mono text-xs text-cyan-300">{shareCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Remove one share"
              onClick={() => setShareCount((n) => Math.max(MIN_SHARES, n - 1))}
              disabled={shareCount <= MIN_SHARES}
            >
              −
            </Button>
            <div className="flex h-9 flex-1 items-center justify-center rounded-lg border border-slate-800 bg-ink-900/60 font-mono text-sm text-slate-100">
              {shareCount} shares
            </div>
            <Button
              variant="outline"
              size="icon"
              aria-label="Add one share"
              onClick={() => setShareCount((n) => Math.min(MAX_SHARES, n + 1))}
              disabled={shareCount >= MAX_SHARES}
            >
              +
            </Button>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            {shareCount - 1} random shares + 1 derived share that closes the XOR to the target.
          </p>
        </div>

        <div>
          <Label>Share length</Label>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Share length in bytes">
            {SHARE_LENGTHS.map((len) => (
              <button
                key={len}
                type="button"
                aria-pressed={shareLength === len}
                onClick={() => setShareLength(len)}
                className={cn(
                  'h-9 rounded-lg border font-mono text-xs transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  shareLength === len
                    ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                    : 'border-slate-800 bg-ink-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200',
                )}
              >
                {len} B
              </button>
            ))}
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          className="w-full"
          onClick={() => runGenerate(shareCount, shareLength)}
        >
          <RefreshIcon className="h-4 w-4" />
          Generate shares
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
          <span className="font-semibold text-slate-400">Example.</span> Give share 1 to Alice,
          share 2 to Bob, share 3 to Carol. Any two shares are still pure noise; only all three
          together reconstruct the target key.{' '}
          {shareLength === 32
            ? 'For 256-bit targets, 2-of-3 or 3-of-5 splits are a common choice.'
            : `Each share is ${shareLength} bytes (${shareLength * 8} bits of entropy).`}
        </div>
      </div>

      {/* Output */}
      <div className="min-w-0 space-y-4">
        {state ? (
          <>
            <section className="animate-fade-in-up rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-slate-100">Target key</h2>
                    <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                      ≈ {state.byteLength * 8} bits
                    </span>
                    {stale && (
                      <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                        Settings changed — press Generate shares
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {state.count} shares × {state.byteLength} bytes · session id{' '}
                    <span className="font-mono">{state.seed}</span>
                  </p>
                </div>
                <CopyButton text={state.target} label="Copy target" copiedLabel="Copied!" />
              </div>

              <div className="mt-3 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] px-3.5 py-3">
                <code className="block break-all font-mono text-[13px] leading-relaxed text-cyan-100">
                  {state.target}
                </code>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <CopyButton
                  text={state.shares.join('\n')}
                  label="Copy all shares"
                  copiedLabel="Copied all!"
                  variant="secondary"
                />
                <Button variant="primary" size="sm" onClick={handleVerify}>
                  <CheckIcon className="h-3.5 w-3.5" />
                  Verify XOR
                </Button>
              </div>

              {verify ? (
                <div
                  role="status"
                  className={cn(
                    'mt-3 rounded-xl border px-3.5 py-3 text-xs leading-relaxed',
                    verify.valid
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-200',
                  )}
                >
                  <div className="flex items-start gap-2">
                    {verify.valid ? (
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <XIcon className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {verify.valid
                          ? `Valid — XOR of all ${state.count} shares equals the target key.`
                          : `Mismatch — XOR of the ${state.count} shares does not equal the target key.`}
                      </p>
                      <p className="mt-1 break-all font-mono text-[11px] opacity-80">
                        xor_result = {verify.xorResult}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                  Press <span className="text-slate-400">Verify XOR</span> to recompute the XOR of
                  every displayed share and compare it with the target key.
                </p>
              )}
            </section>

            <section
              aria-label="Generated shares"
              className="animate-fade-in-up overflow-hidden rounded-2xl border border-slate-800/90 bg-ink-850/80 shadow-panel"
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/50 px-4 py-2.5">
                <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-500">
                  <LayersIcon className="h-3.5 w-3.5" />
                  {state.count} shares
                </div>
                <span className="font-mono text-[10px] text-slate-600">
                  XOR → target
                </span>
              </div>
              <ol className="max-h-[440px] divide-y divide-slate-800/70 overflow-y-auto">
                {state.shares.map((share, index) => {
                  const derived = index === state.shares.length - 1;
                  return (
                    <li
                      key={`${index}-${share.slice(0, 12)}`}
                      className="group px-4 py-3 transition-colors hover:bg-slate-800/25"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Share {index + 1}
                          </span>
                          <span
                            className={cn(
                              'rounded-full px-1.5 py-0.5 text-[10px] font-medium',
                              derived
                                ? 'bg-indigo-400/10 text-indigo-300 ring-1 ring-inset ring-indigo-400/25'
                                : 'bg-slate-800 text-slate-400',
                            )}
                          >
                            {derived ? 'derived' : 'random'}
                          </span>
                        </div>
                        <CopyButton
                          text={share}
                          label={`Copy share ${index + 1}`}
                          copiedLabel="Copied!"
                          hideLabel
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 opacity-70 group-hover:opacity-100"
                        />
                      </div>
                      <code className="block break-all font-mono text-[12.5px] leading-relaxed text-slate-100">
                        {share}
                      </code>
                    </li>
                  );
                })}
              </ol>
            </section>
          </>
        ) : (
          <div className="rounded-2xl border border-slate-800/90 bg-ink-850/40 p-8 text-sm text-slate-500">
            Generating shares…
          </div>
        )}
      </div>
    </div>
  );
}
