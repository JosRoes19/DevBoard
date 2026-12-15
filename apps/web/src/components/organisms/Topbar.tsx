import { useEffect, useRef, useState } from 'react';
import { LogOut, Menu, Plus, Search, User } from 'lucide-react';
import { Avatar } from '@/components/atoms/Avatar';
import { Button } from '@/components/atoms/Button';
import { LanguageSwitcher } from '@/components/atoms/LanguageSwitcher';
import { useTranslation } from '@/hooks/useTranslation';

interface TopbarProps {
  projectName: string;
  sectionTitle: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onCreateTaskClick?: (() => void) | undefined;
  userInitials?: string;
  userName?: string;
  userEmail?: string;
  onProfileClick?: (() => void) | undefined;
  onLogoutClick?: (() => void) | undefined;
  onMenuClick?: (() => void) | undefined;
}

export function Topbar({
  projectName,
  sectionTitle,
  searchQuery,
  onSearchChange,
  onCreateTaskClick,
  userInitials = 'DB',
  userName,
  userEmail,
  onProfileClick,
  onLogoutClick,
  onMenuClick,
}: TopbarProps) {
  const { t } = useTranslation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="flex h-[60px] w-full shrink-0 items-center justify-between gap-[8px] border-b border-[#2a364a] bg-[#0f172a] px-[12px] sm:h-[64px] sm:px-[24px]">
      <div className="flex min-w-0 items-center gap-[8px]">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={t.nav.ariaLabel}
          className="inline-flex shrink-0 rounded-[6px] p-[6px] text-[#94a3b8] transition-colors hover:bg-[#1e293b] hover:text-[#f8fafc] md:hidden cursor-pointer"
        >
          <Menu className="size-[18px]" aria-hidden="true" />
        </button>

        <nav aria-label={t.topbar.breadcrumbAria} className="flex min-w-0 items-center gap-[6px] sm:gap-[8px]">
          <span className="hidden truncate text-[13px] font-medium text-[#94a3b8] sm:inline">
            {projectName}
          </span>
          <span className="hidden text-[12px] text-[#64748b] sm:inline" aria-hidden="true">
            &gt;
          </span>
          <span className="truncate text-[13px] font-semibold text-[#f8fafc]">{sectionTitle}</span>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-[8px] sm:gap-[12px]">
        <div role="search" className="hidden md:block">
          <label className="flex h-[34px] w-[260px] items-center justify-between rounded-[8px] border border-[#334155] bg-[#1e293b] pl-[12px] pr-[10px] transition-colors focus-within:border-[#6366f1]">
            <span className="flex flex-1 items-center gap-[8px]">
              <Search className="size-[13px] shrink-0 text-[#94a3b8]" aria-hidden="true" />
              <input
                type="search"
                name="q"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t.topbar.searchPlaceholder}
                aria-label={t.topbar.searchAria}
                className="w-full bg-transparent text-[12px] text-[#f8fafc] placeholder:text-[#94a3b8] focus:outline-none"
              />
            </span>
            <kbd className="text-[11px] font-semibold text-[#64748b]">⌘K</kbd>
          </label>
        </div>

        <LanguageSwitcher />

        <Button
          size="sm"
          onClick={onCreateTaskClick}
          aria-label={t.topbar.createTask}
          className="px-[10px] py-[7px] text-[12px] sm:px-[14px] sm:py-[8px]"
        >
          <Plus className="size-[13px]" aria-hidden="true" />
          <span className="hidden sm:inline">{t.topbar.createTask}</span>
        </Button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={t.topbar.userMenuAria}
            title={userName ?? t.topbar.userTitle}
            className="rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1] cursor-pointer"
          >
            <Avatar initials={userInitials} color="indigo" size="md" />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label={t.topbar.userMenuAria}
              className="absolute right-0 top-[44px] z-50 w-[224px] rounded-[10px] border border-[#334155] bg-[#1e293b] py-[6px] shadow-xl"
            >
              {(userName || userEmail) && (
                <div className="border-b border-white/[0.07] px-[14px] py-[8px]">
                  {userName && (
                    <p className="truncate text-[13px] font-semibold text-[#f8fafc]">
                      {userName}
                    </p>
                  )}
                  {userEmail && (
                    <p className="truncate text-[11px] text-[#94a3b8]">{userEmail}</p>
                  )}
                </div>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onProfileClick?.();
                }}
                className="flex w-full items-center gap-[10px] px-[14px] py-[9px] text-left text-[13px] font-medium text-[#e2e8f0] transition-colors hover:bg-white/[0.06] cursor-pointer"
              >
                <User className="size-[14px] text-[#94a3b8]" aria-hidden="true" />
                <span>{t.topbar.editProfile}</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onLogoutClick?.();
                }}
                className="flex w-full items-center gap-[10px] px-[14px] py-[9px] text-left text-[13px] font-medium text-[#fca5a5] transition-colors hover:bg-[#ef4444]/10 cursor-pointer"
              >
                <LogOut className="size-[14px] text-[#ef4444]" aria-hidden="true" />
                <span>{t.topbar.logout}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
