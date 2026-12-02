import { cn } from '@/lib/cn';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const badgeSizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'size-[26px] rounded-[7px] text-[11px]',
  md: 'size-[28px] rounded-[8px] text-[11px]',
  lg: 'size-[34px] rounded-[9px] text-[14px]',
};

const wordmarkSizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-[15px] leading-none',
  md: 'text-[16px] leading-none',
  lg: 'text-[22px] leading-none',
};

export function BrandLogo({ size = 'md', className }: BrandLogoProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center select-none',
        size === 'sm' ? 'gap-[8px]' : 'gap-[10px]',
        className,
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-center justify-center bg-[#6366f1] font-bold text-white',
          badgeSizeClasses[size],
        )}
        aria-hidden="true"
      >
        DB
      </div>
      <span
        className={cn(
          'font-bold tracking-tight text-[#f8fafc]',
          wordmarkSizeClasses[size],
        )}
      >
        DevBoard
      </span>
    </div>
  );
}
