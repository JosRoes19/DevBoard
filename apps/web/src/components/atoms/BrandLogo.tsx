import { cn } from '@/lib/cn';

interface BrandLogoProps {
  size?: 'sm' | 'lg';
  className?: string;
}

export function BrandLogo({ size = 'lg', className }: BrandLogoProps) {
  const isLarge = size === 'lg';

  return (
    <div
      className={cn(
        'inline-flex items-center select-none',
        isLarge ? 'gap-[10px]' : 'gap-[8px]',
        className,
      )}
    >
      <div
        className={cn(
          'flex shrink-0 items-center justify-center bg-[#6366f1] font-bold text-white',
          isLarge
            ? 'size-[34px] rounded-[9px] text-[14px]'
            : 'size-[26px] rounded-[7px] text-[11px]',
        )}
        aria-hidden="true"
      >
        DB
      </div>
      <span
        className={cn(
          'font-bold tracking-tight text-[#f8fafc]',
          isLarge ? 'text-[22px] leading-none' : 'text-[16px] leading-none',
        )}
      >
        DevBoard
      </span>
    </div>
  );
}
