import { Plus, Search } from 'lucide-react';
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
}

export function Topbar({
  projectName,
  sectionTitle,
  searchQuery,
  onSearchChange,
  onCreateTaskClick,
  userInitials = 'DB',
}: TopbarProps) {
  const { t } = useTranslation();

  return (
    <header className="flex h-[64px] w-full shrink-0 items-center justify-between border-b border-[#2a364a] bg-[#0f172a] px-[24px]">
      <nav aria-label={t.topbar.breadcrumbAria} className="flex items-center gap-[8px]">
        <span className="text-[13px] font-medium text-[#94a3b8]">{projectName}</span>
        <span className="text-[12px] text-[#64748b]" aria-hidden="true">
          &gt;
        </span>
        <span className="text-[13px] font-semibold text-[#f8fafc]">{sectionTitle}</span>
      </nav>

      <div className="flex items-center gap-[12px]">
        <label className="hidden h-[34px] w-[260px] items-center justify-between rounded-[8px] border border-[#334155] bg-[#1e293b] pl-[12px] pr-[10px] transition-colors focus-within:border-[#6366f1] md:flex">
          <span className="flex flex-1 items-center gap-[8px]">
            <Search className="size-[13px] shrink-0 text-[#94a3b8]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.topbar.searchPlaceholder}
              aria-label={t.topbar.searchAria}
              className="w-full bg-transparent text-[12px] text-[#f8fafc] placeholder:text-[#94a3b8] focus:outline-none"
            />
          </span>
          <kbd className="text-[11px] font-semibold text-[#64748b]">⌘K</kbd>
        </label>

        <LanguageSwitcher />

        <Button
          size="sm"
          onClick={onCreateTaskClick}
          className="px-[14px] py-[8px] text-[12px]"
        >
          <Plus className="size-[13px]" aria-hidden="true" />
          {t.topbar.createTask}
        </Button>

        <Avatar
          initials={userInitials}
          color="indigo"
          size="md"
          title={t.topbar.userTitle}
        />
      </div>
    </header>
  );
}
