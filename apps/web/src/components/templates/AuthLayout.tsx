import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/atoms/BrandLogo';

interface AuthLayoutProps {
  children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center gap-[24px] bg-[#0f172a] px-[16px] py-[32px]">
      <BrandLogo size="lg" />
      {children}
    </main>
  );
}
