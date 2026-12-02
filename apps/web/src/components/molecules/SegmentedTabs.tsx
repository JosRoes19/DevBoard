import { cn } from '@/lib/cn';

export interface SegmentedTabOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedTabsProps<T extends string> {
  options: ReadonlyArray<SegmentedTabOption<T>>;
  value: T;
  onChange: (value: T) => void;
  variant?: 'pill' | 'underline';
  ariaLabel?: string;
}

export function SegmentedTabs<T extends string>({
  options,
  value,
  onChange,
  variant = 'pill',
  ariaLabel = 'Opciones',
}: SegmentedTabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex w-full gap-[24px] border-b border-white/[0.06]"
      >
        {options.map((option) => {
          const isActive = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(option.value)}
              className={cn(
                '-mb-px border-b-2 pb-[10px] text-[13px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]',
                isActive
                  ? 'border-[#6366f1] font-semibold text-[#f8fafc]'
                  : 'border-transparent font-medium text-[#94a3b8] hover:text-[#f8fafc]',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="flex w-full gap-[4px] rounded-[9px] bg-[#0f172a] p-[4px]"
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex-1 rounded-[7px] py-[8px] text-center text-[12px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]',
              isActive
                ? 'bg-[#263348] text-[#f8fafc]'
                : 'text-[#94a3b8] hover:text-[#f8fafc]',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
