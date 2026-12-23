'use client';

import { useEffect, useRef, useState } from 'react';
import { Button, type ButtonProps } from '@/components/ui/button';
import { CheckIcon, CopyIcon, XIcon } from '@/components/icons';
import { cn } from '@/lib/cn';

type CopyState = 'idle' | 'copied' | 'error';

export interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  text: string;
  label?: string;
  copiedLabel?: string;
  hideLabel?: boolean;
}

async function writeClipboard(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the legacy path (permissions, embedded webviews).
    }
  }
  if (typeof document === 'undefined') throw new Error('Clipboard unavailable');
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.top = '0';
  area.style.left = '-9999px';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } finally {
    document.body.removeChild(area);
  }
  if (!ok) throw new Error('Copy command was rejected');
}

export function CopyButton({
  text,
  label = 'Copy',
  copiedLabel = 'Copied!',
  hideLabel = false,
  variant = 'secondary',
  size = 'sm',
  className,
  disabled,
  ...rest
}: CopyButtonProps) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    if (timer.current) clearTimeout(timer.current);
    try {
      await writeClipboard(text);
      setState('copied');
    } catch {
      setState('error');
    }
    timer.current = setTimeout(() => setState('idle'), 1500);
  }

  const shownLabel = state === 'copied' ? copiedLabel : state === 'error' ? 'Copy failed' : label;

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      disabled={disabled}
      className={cn(
        state === 'copied' && 'text-emerald-300 ring-emerald-400/40',
        state === 'error' && 'text-rose-300 ring-rose-400/40',
        className,
      )}
      aria-label={hideLabel ? `${label}${state === 'copied' ? ' (copied)' : ''}` : undefined}
      {...rest}
    >
      {state === 'copied' ? (
        <CheckIcon className="h-3.5 w-3.5 shrink-0" />
      ) : state === 'error' ? (
        <XIcon className="h-3.5 w-3.5 shrink-0" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5 shrink-0" />
      )}
      {!hideLabel && (
        <span aria-live="polite" className="tabular-nums">
          {shownLabel}
        </span>
      )}
      {hideLabel && (
        <span aria-live="polite" className="sr-only">
          {shownLabel}
        </span>
      )}
    </Button>
  );
}
