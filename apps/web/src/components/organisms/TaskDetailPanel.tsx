import { useEffect, useState, type FormEvent } from 'react';
import { Send, Trash2, X } from 'lucide-react';
import { Avatar } from '@/components/atoms/Avatar';
import { Badge, type BadgeVariant } from '@/components/atoms/Badge';
import { Button } from '@/components/atoms/Button';
import { useTranslation } from '@/hooks/useTranslation';
import type { TaskItem, TaskPriority } from '@/store/tasks.store';

interface TaskDetailPanelProps {
  task: TaskItem;
  onClose: () => void;
  onAddComment: (taskId: string, content: string) => void;
  onDelete?: (taskId: string) => void;
}

const priorityVariantMap: Record<TaskPriority, BadgeVariant> = {
  Alta: 'danger',
  Media: 'amber',
  Baja: 'emerald',
};

function renderMarkdownBlock(markdown: string) {
  return markdown.split('\n').map((line, index) => {
    if (line.startsWith('### ') || line.startsWith('## ')) {
      const heading = line.replace(/^#{2,3}\s+/, '');
      return (
        <h3 key={index} className="text-[12px] font-bold text-[#f8fafc]">
          {heading}
        </h3>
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

export function TaskDetailPanel({
  task,
  onClose,
  onAddComment,
  onDelete,
}: TaskDetailPanelProps) {
  const { t } = useTranslation();
  const [commentText, setCommentText] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    setConfirmingDelete(false);
  }, [task.id]);

  const handleSubmitComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(task.id, commentText);
    setCommentText('');
  };

  return (
    <aside
      aria-label={task.code}
      className="flex w-full shrink-0 flex-col gap-[16px] border-t border-white/[0.06] bg-[#141d32] px-[22px] py-[20px] xl:w-[420px] xl:border-l xl:border-t-0"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-[8px]">
          <span className="text-[12px] font-bold text-[#6366f1]">{task.code}</span>
          <Badge variant="neutral">{t.board.columns[task.status]}</Badge>
        </div>

        <div className="flex items-center gap-[6px]">
          {onDelete &&
            (confirmingDelete ? (
              <div className="flex items-center gap-[4px]">
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="inline-flex items-center gap-[4px] rounded-[6px] bg-[#ef4444] px-[8px] py-[4px] text-[11px] font-semibold text-white transition-colors hover:bg-[#dc2626] cursor-pointer"
                >
                  <Trash2 className="size-[12px]" aria-hidden="true" />
                  <span>{t.taskModal.confirmDeleteTask}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-[6px] px-[6px] py-[4px] text-[11px] text-[#94a3b8] hover:text-[#f8fafc] cursor-pointer"
                >
                  {t.common.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                aria-label={t.taskModal.deleteTask}
                title={t.taskModal.deleteTask}
                className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#ef4444]/15 hover:text-[#ef4444] cursor-pointer"
              >
                <Trash2 className="size-[15px]" aria-hidden="true" />
              </button>
            ))}

          <button
            type="button"
            onClick={onClose}
            aria-label={t.backlog.detail.closeAria}
            className="rounded-[6px] p-[4px] text-[#94a3b8] transition-colors hover:bg-[#1e293b] hover:text-[#f8fafc] cursor-pointer"
          >
            <X className="size-[15px]" aria-hidden="true" />
          </button>
        </div>
      </div>

      <h2 className="text-[16px] font-bold leading-snug text-[#f8fafc]">
        {task.title}
      </h2>

      <div className="flex flex-col gap-[8px] rounded-[8px] border border-white/[0.07] bg-[#0f172a]/55 px-[12px] py-[10px]">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#94a3b8]">
            {t.backlog.detail.priority}
          </span>
          <Badge variant={priorityVariantMap[task.priority]}>
            {t.taskModal.priorities[task.priority]}
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#94a3b8]">
            {t.backlog.detail.assignee}
          </span>
          <div className="flex items-center gap-[6px]">
            <Avatar
              initials={task.assignee.initials}
              color={task.assignee.color}
              size="sm"
              className="size-[20px] text-[8px]"
            />
            <span className="text-[12px] font-medium text-[#f8fafc]">
              {task.assignee.label}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#94a3b8]">
            {t.backlog.detail.tags}
          </span>
          <Badge variant="indigo">{t.taskModal.tags[task.tag]}</Badge>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-[#94a3b8]">
            {t.backlog.detail.sprint}
          </span>
          <span className="text-[12px] font-semibold text-[#f8fafc]">
            {task.sprintName}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-[6px]">
        <h3 className="text-[12px] font-semibold text-[#94a3b8]">
          {t.backlog.detail.descriptionTitle}
        </h3>
        <div className="flex flex-col gap-[4px] rounded-[8px] border border-white/[0.07] bg-[#0f172a]/[0.45] px-[12px] py-[10px]">
          {renderMarkdownBlock(task.description)}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-[8px]">
        <h3 className="text-[12px] font-semibold text-[#94a3b8]">
          {t.backlog.detail.commentsTitle} ({task.comments.length})
        </h3>

        <div className="flex flex-col gap-[8px]">
          {task.comments.length === 0 ? (
            <p className="rounded-[8px] bg-[#0f172a]/40 px-[10px] py-[10px] text-[11px] text-[#64748b]">
              {t.backlog.detail.emptyComments}
            </p>
          ) : (
            task.comments.map((comment) => (
              <div
                key={comment.id}
                className="flex flex-col gap-[4px] rounded-[8px] bg-[#0f172a]/40 px-[10px] py-[8px]"
              >
                <div className="flex items-center gap-[8px]">
                  <Avatar
                    initials={comment.authorInitials}
                    color={comment.authorColor}
                    size="sm"
                    className="size-[18px] text-[8px]"
                  />
                  <span className="text-[11px] font-semibold text-[#f8fafc]">
                    {comment.authorName}
                  </span>
                  <span className="text-[10px] text-[#64748b]">
                    {comment.timeAgo}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#94a3b8]">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={handleSubmitComment}
          className="mt-auto flex items-center gap-[8px] pt-[6px]"
        >
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={t.backlog.detail.addCommentPlaceholder}
            aria-label={t.backlog.detail.addCommentPlaceholder}
            className="flex-1 rounded-[8px] border border-[#334155] bg-[#0f172a] px-[10px] py-[7px] text-[12px] text-[#f8fafc] placeholder:text-[#64748b] focus:border-[#6366f1] focus:outline-none"
          />
          <Button type="submit" size="sm" className="px-[10px] py-[7px]">
            <Send className="size-[12px]" aria-hidden="true" />
            {t.backlog.detail.sendComment}
          </Button>
        </form>
      </div>
    </aside>
  );
}
