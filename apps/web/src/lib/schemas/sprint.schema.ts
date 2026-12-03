import { z } from 'zod';
import type { TranslationDictionary } from '@/i18n/types';

export function createSprintSchema(t: TranslationDictionary) {
  return z
    .object({
      name: z.string().trim().min(1, t.sprints.validation.nameRequired),
      startDate: z.string().trim().min(1, t.sprints.validation.startDateRequired),
      endDate: z.string().trim().min(1, t.sprints.validation.endDateRequired),
      totalPoints: z.coerce.number().int().min(1, t.sprints.validation.pointsMin),
    })
    .refine((data) => !data.startDate || !data.endDate || data.endDate >= data.startDate, {
      message: t.sprints.validation.endBeforeStart,
      path: ['endDate'],
    });
}

export type CreateSprintFormValues = z.infer<ReturnType<typeof createSprintSchema>>;
