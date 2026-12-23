'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MAX_LENGTH } from '@/lib/formats';
import { cn } from '@/lib/cn';

const PRESETS = [8, 16, 24, 32, 48, 64, 128, 256] as const;

export interface LengthSliderProps {
  value: number;
  onChange: (value: number) => void;
  unitLabel: string;
  disabled?: boolean;
}

function clampLength(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.min(MAX_LENGTH, Math.max(1, Math.trunc(n)));
}

export function LengthSlider({ value, onChange, unitLabel, disabled = false }: LengthSliderProps) {
  const percent = ((value - 1) / (MAX_LENGTH - 1)) * 100;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <Label className="mb-0">Length</Label>
        <span className="font-mono text-xs text-cyan-300">
          {disabled ? '128 bits fixed' : `${value} ${unitLabel}`}
        </span>
      </div>

      {disabled ? (
        <div className="rounded-xl border border-slate-800 bg-ink-900/50 px-3 py-3 text-xs leading-relaxed text-slate-400">
          UUID v4 is always 128 bits (122 random bits) and 36 characters. Length is ignored.
        </div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                aria-pressed={value === preset}
                className={cn(
                  'h-8 min-w-[2.6rem] rounded-lg border px-2 font-mono text-xs transition-colors',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70',
                  value === preset
                    ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                    : 'border-slate-800 bg-ink-900/60 text-slate-400 hover:border-slate-600 hover:text-slate-200',
                )}
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <input
                type="range"
                min={1}
                max={MAX_LENGTH}
                step={1}
                value={value}
                onChange={(e) => onChange(clampLength(Number(e.target.value)))}
                aria-label="Key length"
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-800 accent-cyan-400"
                style={{
                  background: `linear-gradient(to right, rgb(34 211 238) 0%, rgb(34 211 238) ${percent}%, rgb(30 41 59) ${percent}%, rgb(30 41 59) 100%)`,
                }}
              />
            </div>
            <div className="w-[5.5rem] shrink-0">
              <Input
                type="number"
                min={1}
                max={MAX_LENGTH}
                step={1}
                value={value}
                onChange={(e) => onChange(clampLength(Number(e.target.value)))}
                aria-label={`Custom length (1 to ${MAX_LENGTH})`}
                className="h-9 px-2 text-center font-mono text-xs"
              />
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
            Any value from 1 to {MAX_LENGTH} {unitLabel}. Presets mark common key sizes.
          </p>
        </>
      )}
    </div>
  );
}
