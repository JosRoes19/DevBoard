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
        'flex w-full items-center gap-[8px] rounded-[8px] border bg-[#0f172a] px-[12px] py-[10px] transition-colors focus-within:border-[#6366f1]',
        hasError ? 'border-[#ef4444]' : 'border-[#334155]',
      )}
    >
      <input
        ref={ref}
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
