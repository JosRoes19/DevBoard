import { cn } from '@/lib/cn';

export type AvatarColor = 'indigo' | 'emerald' | 'amber' | 'slate';
export type AvatarSize = 'sm' | 'md';

interface AvatarProps {
  initials: string;
  color?: AvatarColor;
  size?: AvatarSize;
  title?: string;
  className?: string;
}

const colorClasses: Record<AvatarColor, string> = {
  indigo: 'bg-[#6366f1]',
  emerald: 'bg-[#10b981]',
  amber: 'bg-[#f59e0b]',
  slate: 'bg-[#334155]',
};

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'size-[24px] text-[10px]',
  md: 'size-[30px] text-[13px]',
};

export function Avatar({
  initials,
  color = 'indigo',
  size = 'md',
  title,
  className,
}: AvatarProps) {
  return (
    <span
      title={title}
      aria-label={title ?? initials}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white select-none',
        colorClasses[color],
        sizeClasses[size],
        className,
      )}
    >
      {initials.slice(0, 2).toUpperCase()}
    </span>
  );
}
