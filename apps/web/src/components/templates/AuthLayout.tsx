import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/atoms/BrandLogo';
import { LanguageSwitcher } from '@/components/atoms/LanguageSwitcher';
import { AuthShowcase } from '@/components/organisms/AuthShowcase';
import { useTranslation } from '@/hooks/useTranslation';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-screen w-full bg-[#0f172a]">
      <main className="flex w-full shrink-0 flex-col justify-between border-r border-white/[0.06] bg-[#0f172a] px-[24px] pb-[40px] pt-[48px] sm:px-[72px] lg:w-[620px]">
        <div className="flex w-full items-center justify-between">
          <BrandLogo size="md" />
          <div className="flex items-center gap-[8px]">
            <LanguageSwitcher />
            <span className="rounded-[5px] bg-[#94a3b8]/10 px-[8px] py-[3px] text-[11px] font-semibold text-[#94a3b8]">
              {t.common.version}
            </span>
          </div>
        </div>

        <div className="my-auto py-[32px]">{children}</div>

        <p className="text-[11px] text-[#64748b]">{t.auth.footerNote}</p>
      </main>

      <AuthShowcase />
    </div>
  );
}
