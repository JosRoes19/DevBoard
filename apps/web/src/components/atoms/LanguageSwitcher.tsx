import { Languages } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t.common.switchLanguageAria}
      className={cn(
        'inline-flex items-center gap-[2px] rounded-[7px] border border-[#334155] bg-[#1e293b] p-[2px]',
        className,
      )}
    >
      <Languages
        className="mx-[5px] size-[12px] text-[#94a3b8]"
        aria-hidden="true"
      />
      {(['es', 'en'] as const).map((item) => {
        const isActive = locale === item;
        return (
          <button
            key={item}
            type="button"
            onClick={() => setLocale(item)}
            aria-pressed={isActive}
            className={cn(
              'rounded-[5px] px-[7px] py-[3px] text-[11px] font-semibold uppercase transition-colors cursor-pointer',
              isActive
                ? 'bg-[#6366f1] text-white'
                : 'text-[#94a3b8] hover:text-[#f8fafc]',
            )}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
