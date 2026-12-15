import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  rightElement?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { hasError = false, rightElement, className, ...props },
  ref,
) {
  return (
    <div
      className={cn(
        'flex w-full items-center gap-[8px] rounded-[8px] border bg-[#1e293b]/[0.45] px-[14px] py-[11px] transition-colors focus-within:border-[#6366f1]',
        hasError ? 'border-[#ef4444]' : 'border-white/[0.09]',
      )}
    >
      <input
        ref={ref}
        aria-invalid={hasError ? 'true' : 'false'}
        className={cn(
          'w-full bg-transparent text-[13px] text-[#f8fafc] placeholder:text-[#64748b] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60',
          className,
        )}
        {...props}
      />
      {rightElement && <div className="flex shrink-0 items-center">{rightElement}</div>}
    </div>
  );
});
