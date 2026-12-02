import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type BadgeVariant = 'indigo' | 'emerald' | 'amber' | 'danger' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  indigo: 'bg-[#6366f1]/[0.16] border-[#6366f1]/[0.35] text-[#6366f1]',
  emerald: 'bg-[#10b981]/[0.16] border-[#10b981]/[0.35] text-[#10b981]',
  amber: 'bg-[#f59e0b]/[0.16] border-[#f59e0b]/[0.35] text-[#f59e0b]',
  danger: 'bg-[#ef4444]/[0.16] border-[#ef4444]/[0.35] text-[#ef4444]',
  neutral: 'bg-[#94a3b8]/10 border-white/[0.08] text-[#94a3b8]',
};

export function Badge({ variant = 'indigo', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-[6px] border px-[8px] py-[3px] text-[11px] font-semibold leading-none whitespace-nowrap',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
