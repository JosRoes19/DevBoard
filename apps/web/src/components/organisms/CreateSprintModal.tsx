import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { useTranslation } from '@/hooks/useTranslation';
import { createSprintSchema } from '@/lib/schemas/sprint.schema';
import type { CreateSprintPayload } from '@/store/sprints.store';

interface CreateSprintModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CreateSprintPayload) => void;
}

interface FieldErrors {
  name?: string;
  startDate?: string;
  endDate?: string;
  totalPoints?: string;
}

export function CreateSprintModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateSprintModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalPoints, setTotalPoints] = useState('20');
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setName('');
    setStartDate('');
    setEndDate('');
    setTotalPoints('20');
    setErrors({});
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createSprintSchema(t).safeParse({
      name,
      startDate,
      endDate,
      totalPoints,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === 'name' ||
          field === 'startDate' ||
          field === 'endDate' ||
          field === 'totalPoints'
        ) {
          nextErrors[field] ??= issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      name: parsed.data.name,
      startDate: parsed.data.startDate,
      endDate: parsed.data.endDate,
      dateRange: `${parsed.data.startDate} – ${parsed.data.endDate}`,
      totalPoints: parsed.data.totalPoints,
    });
    resetAndClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-sprint-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-[16px] backdrop-blur-xs"
    >
      <div className="flex w-full max-w-[440px] flex-col gap-[18px] rounded-[14px] border border-[#334155] bg-[#1e293b] p-[24px] shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="create-sprint-title" className="text-[18px] font-bold text-[#f8fafc]">
            {t.sprints.modalTitle}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t.sprints.closeModalAria}
            className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#263348] hover:text-[#f8fafc] cursor-pointer"
          >
            <X className="size-[16px]" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[16px]">
          <FormField id="sprint-name" label={t.sprints.nameLabel} error={errors.name}>
            <Input
              id="sprint-name"
              placeholder={t.sprints.namePlaceholder}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              hasError={Boolean(errors.name)}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2">
            <FormField
              id="sprint-start-date"
              label={t.sprints.startDateLabel}
              error={errors.startDate}
            >
              <Input
                id="sprint-start-date"
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  if (errors.startDate) {
                    setErrors((prev) => ({ ...prev, startDate: undefined }));
                  }
                }}
                hasError={Boolean(errors.startDate)}
                className="[color-scheme:dark]"
              />
            </FormField>

            <FormField
              id="sprint-end-date"
              label={t.sprints.endDateLabel}
              error={errors.endDate}
            >
              <Input
                id="sprint-end-date"
                type="date"
                min={startDate || undefined}
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  if (errors.endDate) {
                    setErrors((prev) => ({ ...prev, endDate: undefined }));
                  }
                }}
                hasError={Boolean(errors.endDate)}
                className="[color-scheme:dark]"
              />
            </FormField>
          </div>

          <FormField
            id="sprint-points"
            label={t.sprints.pointsLabel}
            error={errors.totalPoints}
          >
            <Input
              id="sprint-points"
              type="number"
              min={1}
              value={totalPoints}
              onChange={(e) => {
                setTotalPoints(e.target.value);
                if (errors.totalPoints) {
                  setErrors((prev) => ({ ...prev, totalPoints: undefined }));
                }
              }}
              hasError={Boolean(errors.totalPoints)}
            />
          </FormField>

          <div className="flex justify-end gap-[10px] pt-[4px]">
            <Button variant="secondary" size="sm" onClick={resetAndClose}>
              {t.common.cancel}
            </Button>
            <Button type="submit" size="sm">
              {t.sprints.submitCreate}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
