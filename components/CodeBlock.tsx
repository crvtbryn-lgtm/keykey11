import { CopyButton } from '@/components/CopyButton';
import { cn } from '@/lib/cn';

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  className?: string;
  copyLabel?: string;
}

export function CodeBlock({
  code,
  language,
  filename,
  className,
  copyLabel = 'Copy',
}: CodeBlockProps) {
  const caption = filename ?? language;
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-slate-800/90 bg-[#050912] shadow-panel',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-900/50 px-3 py-1.5">
        <span className="truncate font-mono text-[11px] uppercase tracking-[0.12em] text-slate-500">
          {caption ?? 'code'}
        </span>
        <CopyButton
          text={code}
          label={copyLabel}
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-[11px]"
        />
      </div>
      <pre className="max-h-[520px] overflow-auto p-4 text-[12.5px] leading-relaxed text-slate-200">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}
