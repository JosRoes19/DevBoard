import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import { Button } from '@/components/atoms/Button';
import { useTranslation } from '@/hooks/useTranslation';
import { cn } from '@/lib/cn';
import { createTaskSchema, type TaskFormValues } from '@/lib/schemas/task.schema';
import { useProjectsStore } from '@/store/projects.store';
import {
  TEAM_ASSIGNEES,
  type TaskItem,
  type TaskPriority,
  type TaskStatus,
  type TaskTag,
} from '@/store/tasks.store';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
  onDelete?: (taskId: string) => void;
  initialTask?: TaskItem | null;
  defaultStatus?: TaskStatus;
  nextCode?: string;
}

const PRIORITY_OPTIONS: ReadonlyArray<TaskPriority> = ['Alta', 'Media', 'Baja'];

const TAG_OPTIONS: ReadonlyArray<TaskTag> = [
  'Feature',
  'Bug',
  'Refactor',
  'DevOps',
  'Backend',
  'Setup',
  'Auth',
  'Reports',
];

function renderMarkdownPreview(markdown: string, emptyText: string) {
  if (!markdown.trim()) {
    return <p className="text-[12px] italic text-[#64748b]">{emptyText}</p>;
  }

  return markdown.split('\n').map((line, index) => {
    if (line.startsWith('### ')) {
      return (
        <h4
          key={index}
          className="mb-[4px] text-[13px] font-semibold text-[#f8fafc]"
        >
          {line.slice(4)}
        </h4>
      );
    }

    const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return (
      <p key={index} className="text-[12px] leading-relaxed text-[#94a3b8]">
        {parts.map((part, partIndex) => {
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code
                key={partIndex}
                className="rounded-[4px] bg-[#1e293b] px-[5px] py-[1px] font-mono text-[11px] text-[#f8fafc]"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={partIndex} className="font-semibold text-[#f8fafc]">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return part;
        })}
      </p>
    );
  });
}

export function TaskModal({
  isOpen,
  onClose,
  onSubmit,
  onDelete,
  initialTask = null,
  defaultStatus = 'todo',
  nextCode = 'DEV-109',
}: TaskModalProps) {
  const { t } = useTranslation();
  const isEditing = Boolean(initialTask);
  const { projects, activeProjectId } = useProjectsStore();
  const activeProject =
    projects.find((p) => p.id === activeProjectId) ?? projects[0];
  const projectMembers = activeProject?.members ?? [];
  const projectGroups = activeProject?.groups ?? [];
  const hasRealSession =
    typeof window !== 'undefined' && Boolean(localStorage.getItem('devboard_token'));

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>('Alta');
  const [tag, setTag] = useState<TaskTag>('Feature');
  const [assigneeInitials, setAssigneeInitials] = useState('DB');
  const [assigneeId, setAssigneeId] = useState<string>('');
  const [groupId, setGroupId] = useState<string>('');
  const [editorTab, setEditorTab] = useState<'write' | 'preview'>('write');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const statusOptions: ReadonlyArray<{ value: TaskStatus; label: string }> = [
    { value: 'todo', label: t.board.columns.todo },
    { value: 'in_progress', label: t.board.columns.in_progress },
    { value: 'in_review', label: t.board.columns.in_review },
    { value: 'done', label: t.board.columns.done },
  ];

  useEffect(() => {
    if (!isOpen) return;
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description);
      setStatus(initialTask.status);
      setPriority(initialTask.priority);
      setTag(initialTask.tag);
      setAssigneeInitials(initialTask.assignee.initials);
      setAssigneeId(initialTask.assigneeId ?? '');
      setGroupId(initialTask.groupId ?? '');
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('Alta');
      setTag('Feature');
      setAssigneeInitials('DB');
      setAssigneeId('');
      setGroupId('');
    }
    setEditorTab('write');
    setConfirmingDelete(false);
    setTitleError(null);
  }, [isOpen, initialTask, defaultStatus]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = createTaskSchema(t).safeParse({
      title,
      description,
      status,
      priority,
      tag,
      assigneeInitials,
      ...(hasRealSession
        ? {
            assigneeId: assigneeId || null,
            groupId: groupId || null,
          }
        : {}),
    });

    if (!parsed.success) {
      setTitleError(parsed.error.issues[0]?.message ?? t.taskModal.validation.titleRequired);
      return;
    }

    onSubmit(parsed.data);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-[16px] backdrop-blur-xs"
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-[620px] flex-col gap-[16px] rounded-[14px] border border-white/[0.07] bg-[#1e293b] px-[24px] py-[22px] shadow-[0px_20px_40px_0px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center justify-between">
          <h2 id="task-modal-title" className="text-[16px] font-bold text-[#f8fafc]">
            {isEditing
              ? `${t.taskModal.editTitle} · ${initialTask?.code}`
              : `${t.taskModal.newTitle} · ${nextCode}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.taskModal.closeAria}
            className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#263348] hover:text-[#f8fafc] cursor-pointer"
          >
            <X className="size-[16px]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-[6px]">
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError) setTitleError(null);
            }}
            placeholder={t.taskModal.titlePlaceholder}
            aria-label={t.taskModal.titleAria}
            className={cn(
              'w-full rounded-[8px] border-[1.5px] bg-[#0f172a] px-[12px] py-[10px] text-[14px] font-medium text-[#f8fafc] placeholder:text-[#64748b] focus:outline-none',
              titleError ? 'border-[#ef4444]' : 'border-[#6366f1]',
            )}
          />
          {titleError && (
            <p role="alert" className="text-[11px] font-medium text-[#ef4444]">
              {titleError}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-[8px] rounded-[8px] border border-white/[0.07] bg-[#0f172a] px-[12px] py-[10px]">
          <div className="flex items-center gap-[12px] text-[11px]">
            <button
              type="button"
              onClick={() => setEditorTab('write')}
              className={cn(
                'cursor-pointer transition-colors',
                editorTab === 'write'
                  ? 'font-semibold text-[#6366f1]'
                  : 'font-medium text-[#94a3b8] hover:text-[#f8fafc]',
              )}
            >
              {t.taskModal.writeTab}
            </button>
            <button
              type="button"
              onClick={() => setEditorTab('preview')}
              className={cn(
                'cursor-pointer transition-colors',
                editorTab === 'preview'
                  ? 'font-semibold text-[#6366f1]'
                  : 'font-medium text-[#94a3b8] hover:text-[#f8fafc]',
              )}
            >
              {t.taskModal.previewTab}
            </button>
          </div>

          {editorTab === 'write' ? (
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t.taskModal.descriptionPlaceholder}
              aria-label={t.taskModal.descriptionAria}
              className="w-full resize-none bg-transparent text-[12px] leading-relaxed text-[#94a3b8] placeholder:text-[#64748b] focus:text-[#f8fafc] focus:outline-none"
            />
          ) : (
            <div className="min-h-[60px] space-y-[4px]">
              {renderMarkdownPreview(description, t.taskModal.emptyPreview)}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-[10px]">
          <label className="flex items-center gap-[4px] rounded-[6px] border border-white/[0.07] bg-[#94a3b8]/[0.16] px-[8px] py-[3px] text-[11px] font-semibold text-[#94a3b8]">
            <span>{t.taskModal.statusLabel}</span>
            <select
              aria-label={t.taskModal.statusLabel}
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="bg-transparent text-[#f8fafc] focus:outline-none cursor-pointer"
            >
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#1e293b]">
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label
            className={cn(
              'flex items-center gap-[4px] rounded-[6px] border px-[8px] py-[3px] text-[11px] font-semibold',
              priority === 'Alta' &&
                'border-[#ef4444]/[0.35] bg-[#ef4444]/[0.16] text-[#ef4444]',
              priority === 'Media' &&
                'border-[#f59e0b]/[0.35] bg-[#f59e0b]/[0.16] text-[#f59e0b]',
              priority === 'Baja' &&
                'border-[#10b981]/[0.35] bg-[#10b981]/[0.16] text-[#10b981]',
            )}
          >
            <span>{t.taskModal.priorityLabel}</span>
            <select
              aria-label={t.taskModal.priorityLabel}
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#1e293b] text-[#f8fafc]">
                  {t.taskModal.priorities[opt]}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-[4px] rounded-[6px] border border-[#6366f1]/[0.35] bg-[#6366f1]/[0.16] px-[8px] py-[3px] text-[11px] font-semibold text-[#6366f1]">
            <span>{t.taskModal.assigneeLabel}</span>
            {hasRealSession ? (
              <select
                aria-label={t.taskModal.assigneeLabel}
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="" className="bg-[#1e293b] text-[#f8fafc]">
                  {t.taskModal.unassignedOption}
                </option>
                {projectMembers.map((member) => (
                  <option
                    key={member.userId}
                    value={member.userId}
                    className="bg-[#1e293b] text-[#f8fafc]"
                  >
                    {member.user.name}
                    {member.customRole ? ` (${member.customRole.name})` : ''}
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label={t.taskModal.assigneeLabel}
                value={assigneeInitials}
                onChange={(e) => setAssigneeInitials(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                {TEAM_ASSIGNEES.map((member) => (
                  <option
                    key={member.initials}
                    value={member.initials}
                    className="bg-[#1e293b] text-[#f8fafc]"
                  >
                    {member.initials}
                  </option>
                ))}
              </select>
            )}
          </label>

          {hasRealSession && (
            <label className="flex items-center gap-[4px] rounded-[6px] border border-[#f59e0b]/[0.35] bg-[#f59e0b]/[0.16] px-[8px] py-[3px] text-[11px] font-semibold text-[#f59e0b]">
              <span>{t.taskModal.groupLabel}</span>
              <select
                aria-label={t.taskModal.groupLabel}
                value={groupId}
                onChange={(e) => setGroupId(e.target.value)}
                className="bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="" className="bg-[#1e293b] text-[#f8fafc]">
                  {t.taskModal.noGroupOption}
                </option>
                {projectGroups.map((group) => (
                  <option
                    key={group.id}
                    value={group.id}
                    className="bg-[#1e293b] text-[#f8fafc]"
                  >
                    {group.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex items-center gap-[4px] rounded-[6px] border border-[#10b981]/[0.35] bg-[#10b981]/[0.16] px-[8px] py-[3px] text-[11px] font-semibold text-[#10b981]">
            <span>{t.taskModal.tagLabel}</span>
            <select
              aria-label={t.taskModal.tagLabel}
              value={tag}
              onChange={(e) => setTag(e.target.value as TaskTag)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              {TAG_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#1e293b] text-[#f8fafc]">
                  {t.taskModal.tags[opt]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-[10px] pt-[4px]">
          <div className="flex items-center gap-[8px]">
            {isEditing && initialTask && onDelete ? (
              confirmingDelete ? (
                <div className="flex items-center gap-[6px]">
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(initialTask.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-[5px] rounded-[7px] bg-[#ef4444] px-[10px] py-[6px] text-[11px] font-semibold text-white transition-colors hover:bg-[#dc2626] cursor-pointer"
                  >
                    <Trash2 className="size-[12px]" aria-hidden="true" />
                    <span>{t.taskModal.confirmDeleteTask}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(false)}
                    className="rounded-[7px] px-[8px] py-[6px] text-[11px] font-medium text-[#94a3b8] hover:text-[#f8fafc] cursor-pointer"
                  >
                    {t.common.cancel}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  className="inline-flex items-center gap-[5px] rounded-[7px] border border-[#ef4444]/30 bg-[#ef4444]/10 px-[10px] py-[6px] text-[11px] font-semibold text-[#ef4444] transition-colors hover:bg-[#ef4444]/20 cursor-pointer"
                >
                  <Trash2 className="size-[12px]" aria-hidden="true" />
                  <span>{t.taskModal.deleteTask}</span>
                </button>
              )
            ) : (
              <span className="text-[11px] text-[#64748b]">
                {isEditing
                  ? `${t.taskModal.editingInSprint} ${initialTask?.sprintName ?? 'Sprint 14'}`
                  : t.taskModal.creatingInSprint}
              </span>
            )}
          </div>

          <div className="flex items-center gap-[10px]">
            <Button
              variant="secondary"
              size="sm"
              onClick={onClose}
              className="bg-[#263348] text-[#94a3b8] hover:text-[#f8fafc]"
            >
              {t.common.cancel}
            </Button>
            <Button type="submit" size="sm" className="px-[14px] py-[8px]">
              {isEditing ? t.taskModal.submitSave : t.taskModal.submitCreate}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
