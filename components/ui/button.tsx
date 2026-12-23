import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children?: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-cyan-400 text-slate-950 font-semibold shadow-[0_10px_30px_-12px_rgba(34,211,238,0.75)] hover:bg-cyan-300 active:bg-cyan-500',
  secondary:
    'bg-slate-800/80 text-slate-100 ring-1 ring-inset ring-slate-700 hover:bg-slate-700/80 hover:ring-slate-600',
  outline:
    'bg-transparent text-slate-200 ring-1 ring-inset ring-slate-700 hover:bg-slate-800/60 hover:ring-slate-500',
  ghost: 'bg-transparent text-slate-300 hover:bg-slate-800/70 hover:text-slate-100',
  danger: 'bg-rose-500/90 text-white hover:bg-rose-500',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-8 gap-1.5 rounded-lg px-2.5 text-xs',
  md: 'h-10 gap-2 rounded-xl px-4 text-sm',
  lg: 'h-12 gap-2 rounded-xl px-5 text-sm sm:text-base',
  icon: 'h-9 w-9 rounded-lg p-0',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = 'secondary', size = 'md', type = 'button', ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap transition-colors duration-150',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950',
        'disabled:cursor-not-allowed disabled:opacity-45',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
});
