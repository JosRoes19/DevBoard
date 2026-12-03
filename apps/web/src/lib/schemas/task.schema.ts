import { z } from 'zod';
import type { TranslationDictionary } from '@/i18n/types';

export function createTaskSchema(t: TranslationDictionary) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, t.taskModal.validation.titleRequired)
      .min(3, t.taskModal.validation.titleMin)
      .max(120, t.taskModal.validation.titleMax),
    description: z
      .string()
      .trim()
      .max(2000, t.taskModal.validation.descriptionMax),
    status: z.enum(['todo', 'in_progress', 'in_review', 'done']),
    priority: z.enum(['Alta', 'Media', 'Baja']),
    tag: z.enum([
      'Feature',
      'Bug',
      'Refactor',
      'DevOps',
      'Backend',
      'Setup',
      'Auth',
      'Reports',
    ]),
    assigneeInitials: z.string().min(1),
    assigneeId: z.string().nullable().optional(),
    groupId: z.string().nullable().optional(),
  });
}

export type TaskFormValues = z.infer<ReturnType<typeof createTaskSchema>>;
