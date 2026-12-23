'use client';

import { useCallback, useEffect, useState } from 'react';
import { CodeBlock } from '@/components/CodeBlock';
import { CopyButton } from '@/components/CopyButton';
import { Button } from '@/components/ui/button';
import { AlertIcon, LockIcon, RefreshIcon } from '@/components/icons';
import { type ChaChaPair, generateChaChaPair } from '@/lib/keygen';
import { luaChaChaSnippet } from '@/lib/lua';

function FieldCard({
  title,
  badge,
  value,
  copyLabel,
  placeholder,
}: {
  title: string;
  badge: string;
  value: string;
  copyLabel: string;
  placeholder: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-ink-950/60 p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            {title}
          </span>
          <span className="rounded-full border border-slate-700/80 bg-slate-900 px-2 py-0.5 font-mono text-[10px] text-slate-400">
            {badge}
          </span>
        </div>
        <CopyButton
          text={value}
          label={copyLabel}
          copiedLabel="Copied!"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-[11px]"
          disabled={!value}
        />
      </div>
      {value ? (
        <code className="block break-all font-mono text-[13px] leading-relaxed text-slate-100">
          {value}
        </code>
      ) : (
        <div className="h-5 w-2/3 animate-pulse-soft rounded bg-slate-800/80" aria-label="Generating">
          <span className="sr-only">{placeholder}</span>
        </div>
      )}
    </div>
  );
}

export function ChaChaTab() {
  const [pair, setPair] = useState<ChaChaPair | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runGenerate = useCallback(() => {
    try {
      setPair(generateChaChaPair());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ChaCha20 key generation failed.');
    }
  }, []);

  useEffect(() => {
    runGenerate();
  }, [runGenerate]);

  const luaSnippet = pair ? luaChaChaSnippet(pair.key, pair.nonce) : '';
  const pairDisplay = pair
    ? `key = "${pair.key}"\nnonce = "${pair.nonce}"`
    : 'Generate a pair first.';

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      {/* Controls */}
      <div className="space-y-5 rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300 ring-1 ring-inset ring-cyan-400/20">
            <LockIcon className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100">ChaCha20 key + nonce</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              A 256-bit key and a 96-bit nonce for the IETF variant of ChaCha20 (RFC 8439) — the
              same primitives used by Luaguard-style archives.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-slate-800 bg-ink-950/50 px-3 py-2.5">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Key</dt>
            <dd className="mt-1 font-mono text-slate-100">32 bytes · 256 bits</dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-ink-950/50 px-3 py-2.5">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Nonce</dt>
            <dd className="mt-1 font-mono text-slate-100">12 bytes · 96 bits</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <Button variant="primary" size="lg" className="w-full" onClick={runGenerate}>
            <RefreshIcon className="h-4 w-4" />
            Generate pair
          </Button>
          <CopyButton
            text={luaSnippet}
            label="Copy as Lua table"
            copiedLabel="Copied Lua!"
            variant="secondary"
            size="lg"
            className="w-full"
            disabled={!pair}
          />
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

        <div className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] px-3 py-3 text-[11px] leading-relaxed text-amber-200/80">
          <span className="font-semibold text-amber-200">Never reuse a nonce</span> with the same
          key. Generate a fresh pair for every message or archive. For encryption, use a vetted
          library (libsodium, OpenSSL, Web Crypto ChaCha20-Poly1305) rather than a hand-written
          cipher.
        </div>
      </div>

      {/* Output */}
      <div className="min-w-0 space-y-4">
        <section className="animate-fade-in-up space-y-4 rounded-2xl border border-slate-800/90 bg-ink-850/80 p-4 shadow-panel sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">Generated pair</h2>
            <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
              hex
            </span>
          </div>

          <FieldCard
            title="Key"
            badge="32 bytes"
            value={pair?.key ?? ''}
            copyLabel="Copy key"
            placeholder="Generating key"
          />
          <FieldCard
            title="Nonce"
            badge="12 bytes"
            value={pair?.nonce ?? ''}
            copyLabel="Copy nonce"
            placeholder="Generating nonce"
          />

          <div className="rounded-xl border border-slate-800/80 bg-ink-950/50 px-3.5 py-3">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Plain text
            </div>
            <pre className="whitespace-pre-wrap break-all font-mono text-[12px] leading-relaxed text-slate-300">
              {pairDisplay}
            </pre>
          </div>
        </section>

        {pair && (
          <div className="animate-fade-in-up">
            <CodeBlock code={luaSnippet} filename="chacha20-key.lua" copyLabel="Copy Lua" />
          </div>
        )}
      </div>
    </div>
  );
}
