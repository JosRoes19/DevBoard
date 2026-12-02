import authGlowSvg from '@/assets/auth-glow.svg';
import { useTranslation } from '@/hooks/useTranslation';

export function AuthShowcase() {
  const { t } = useTranslation();

  return (
    <aside
      aria-label={t.auth.showcase.ariaLabel}
      className="relative hidden flex-1 flex-col items-center justify-center overflow-hidden bg-[#0b1120] px-[40px] lg:flex"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[680px] -translate-x-1/2 -translate-y-1/2"
      >
        <img src={authGlowSvg} alt="" className="size-full object-contain" />
      </div>

      <div className="relative z-10 flex w-full max-w-[520px] flex-col items-center gap-[28px]">
        <div className="flex w-full flex-col gap-[16px]">
          <div className="flex w-full flex-col gap-[10px] rounded-[12px] border border-white/[0.12] bg-[#1e293b]/[0.82] px-[18px] py-[14px] shadow-[0px_20px_40px_0px_rgba(0,0,0,0.5)] backdrop-blur-md">
            <div className="flex w-full items-center justify-between border-b border-white/[0.06] pb-[10px]">
              <p className="text-[13px] font-medium text-[#f8fafc]">
                {t.auth.showcase.commandText}
              </p>
              <span className="rounded-[5px] bg-[#6366f1]/[0.14] px-[8px] py-[3px] text-[11px] font-semibold text-[#6366f1]">
                {t.auth.showcase.enterKey}
              </span>
            </div>

            <div className="flex w-full items-center justify-between rounded-[7px] bg-[#6366f1]/[0.15] px-[10px] py-[7px]">
              <span className="text-[12px] font-semibold text-[#f8fafc]">
                {t.auth.showcase.actionTitle}
              </span>
              <span className="text-[11px] font-medium text-[#6366f1]">
                {t.auth.showcase.actionBadge}
              </span>
            </div>

            <div className="flex w-full items-center justify-between rounded-[7px] px-[10px] py-[7px]">
              <span className="text-[12px] text-[#94a3b8]">
                {t.auth.showcase.assignText}
              </span>
              <span className="text-[11px] font-medium text-[#64748b]">
                {t.auth.showcase.shortcutA}
              </span>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-[14px]">
            <div className="flex flex-col gap-[8px] rounded-[10px] border border-white/[0.08] bg-[#1e293b]/[0.72] px-[14px] py-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#94a3b8]">
                  DEV-102
                </span>
                <span className="rounded-[5px] bg-[#ef4444]/[0.14] px-[8px] py-[3px] text-[11px] font-semibold text-[#ef4444]">
                  {t.auth.showcase.card1Tag}
                </span>
              </div>
              <p className="text-[13px] font-medium text-[#f8fafc]">
                {t.auth.showcase.card1Title}
              </p>
            </div>

            <div className="flex flex-col gap-[8px] rounded-[10px] border border-white/[0.08] bg-[#1e293b]/[0.72] px-[14px] py-[12px]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#94a3b8]">
                  DEV-104
                </span>
                <span className="rounded-[5px] bg-[#10b981]/[0.14] px-[8px] py-[3px] text-[11px] font-semibold text-[#10b981]">
                  {t.auth.showcase.card2Tag}
                </span>
              </div>
              <p className="text-[13px] font-medium text-[#f8fafc]">
                {t.auth.showcase.card2Title}
              </p>
            </div>
          </div>
        </div>

        <p className="text-[12px] font-medium text-[#94a3b8]">
          {t.auth.showcase.caption}
        </p>
      </div>
    </aside>
  );
}
