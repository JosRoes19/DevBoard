import { z } from 'zod';
import type { TranslationDictionary } from '@/i18n/types';

export function createSprintSchema(t: TranslationDictionary) {
  return z.object({
    name: z.string().trim().min(1, t.sprints.validation.nameRequired),
    dateRange: z.string().trim().min(1, t.sprints.validation.dateRangeRequired),
    totalPoints: z.coerce.number().int().min(1, t.sprints.validation.pointsMin),
  });
}

export type CreateSprintFormValues = z.infer<ReturnType<typeof createSprintSchema>>;
