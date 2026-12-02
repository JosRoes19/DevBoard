import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { FormField } from '@/components/molecules/FormField';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import {
  createProjectSchema,
  type CreateProjectFormValues,
} from '@/lib/schemas/project.schema';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CreateProjectFormValues) => void;
}

interface FieldErrors {
  name?: string;
  key?: string;
  description?: string;
}

export function CreateProjectModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateProjectModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [description, setDescription] = useState('');
  const [accentColor, setAccentColor] =
    useState<CreateProjectFormValues['accentColor']>('indigo');
  const [errors, setErrors] = useState<FieldErrors>({});

  const accentOptions: ReadonlyArray<{
    value: CreateProjectFormValues['accentColor'];
    label: string;
    swatchClass: string;
  }> = [
    { value: 'indigo', label: t.projects.colors.indigo, swatchClass: 'bg-[#6366f1]' },
    { value: 'emerald', label: t.projects.colors.emerald, swatchClass: 'bg-[#10b981]' },
    { value: 'amber', label: t.projects.colors.amber, swatchClass: 'bg-[#f59e0b]' },
  ];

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
    setKey('');
    setDescription('');
    setAccentColor('indigo');
    setErrors({});
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createProjectSchema(t).safeParse({
      name,
      key,
      description,
      accentColor,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === 'name' || field === 'key' || field === 'description') {
          nextErrors[field] ??= issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    onSubmit(parsed.data);
    resetAndClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-project-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-[16px] backdrop-blur-xs"
    >
      <div className="flex w-full max-w-[440px] flex-col gap-[18px] rounded-[14px] border border-[#334155] bg-[#1e293b] p-[24px] shadow-2xl">
        <div className="flex items-center justify-between">
          <h2
            id="create-project-title"
            className="text-[18px] font-bold text-[#f8fafc]"
          >
            {t.projects.modalTitle}
          </h2>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={t.projects.closeModalAria}
            className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#263348] hover:text-[#f8fafc] cursor-pointer"
          >
            <X className="size-[16px]" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[16px]">
          <FormField id="project-name" label={t.projects.nameLabel} error={errors.name}>
            <Input
              id="project-name"
              placeholder={t.projects.namePlaceholder}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              hasError={Boolean(errors.name)}
            />
          </FormField>

          <FormField id="project-key" label={t.projects.keyLabel} error={errors.key}>
            <Input
              id="project-key"
              placeholder={t.projects.keyPlaceholder}
              maxLength={5}
              value={key}
              onChange={(e) => {
                setKey(e.target.value.toUpperCase());
                if (errors.key) setErrors((prev) => ({ ...prev, key: undefined }));
              }}
              hasError={Boolean(errors.key)}
            />
          </FormField>

          <FormField
            id="project-description"
            label={t.projects.descriptionLabel}
            error={errors.description}
          >
            <Input
              id="project-description"
              placeholder={t.projects.descriptionPlaceholder}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              hasError={Boolean(errors.description)}
            />
          </FormField>

          <div className="flex flex-col gap-[8px]">
            <span className="text-[12px] font-medium text-[#94a3b8]">
              {t.projects.colorLabel}
            </span>
            <div className="flex gap-[10px]">
              {accentOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setAccentColor(option.value)}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-[6px] rounded-[8px] border py-[8px] text-[12px] font-medium transition-colors cursor-pointer',
                    accentColor === option.value
                      ? 'border-[#6366f1] bg-[#263348] text-[#f8fafc]'
                      : 'border-[#334155] bg-[#0f172a] text-[#94a3b8] hover:text-[#f8fafc]',
                  )}
                >
                  <span className={cn('size-[8px] rounded-full', option.swatchClass)} />
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-[10px] pt-[4px]">
            <Button variant="secondary" size="sm" onClick={resetAndClose}>
              {t.common.cancel}
            </Button>
            <Button type="submit" size="sm">
              {t.projects.createProject}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
