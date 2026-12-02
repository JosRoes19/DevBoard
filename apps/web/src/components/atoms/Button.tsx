import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#6366f1] text-white hover:bg-[#5558e6] active:bg-[#4f46e5] disabled:bg-[#6366f1]/50',
  secondary:
    'bg-[#263348] text-[#f8fafc] border border-[#334155] hover:bg-[#334155] disabled:opacity-50',
  ghost:
    'bg-transparent text-[#94a3b8] hover:text-[#f8fafc] hover:bg-[#263348]/60 disabled:opacity-50',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-[12px] py-[7px] text-[12px] rounded-[7px]',
  md: 'px-[16px] py-[11px] text-[13px] rounded-[8px]',
  lg: 'px-[20px] py-[12px] text-[14px] rounded-[8px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-[8px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1e293b]',
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {isLoading && <Loader2 className="size-[15px] animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
