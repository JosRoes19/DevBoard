import type { ReactNode } from 'react';
import { Label } from '@/components/atoms/Label';
import { cn } from '@/lib/cn';

interface FormFieldProps {
  id: string;
  label: string;
  labelRight?: ReactNode;
  error?: string | undefined;
  children: ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  labelRight,
  error,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('flex w-full flex-col gap-[6px]', className)}>
      <div className="flex items-center justify-between gap-[8px]">
        <Label htmlFor={id}>{label}</Label>
        {labelRight}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[11px] font-medium text-[#ef4444]">
          {error}
        </p>
      )}
    </div>
  );
}
