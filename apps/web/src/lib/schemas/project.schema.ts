import { z } from 'zod';
import type { TranslationDictionary } from '@/i18n/types';

export function createProjectSchema(t: TranslationDictionary) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, t.projects.validation.nameRequired)
      .min(2, t.projects.validation.nameMin)
      .max(50, t.projects.validation.nameMax),
    key: z
      .string()
      .trim()
      .min(2, t.projects.validation.keyLength)
      .max(5, t.projects.validation.keyLength)
      .regex(/^[A-Za-z0-9]+$/, t.projects.validation.keyAlphanumeric),
    description: z
      .string()
      .trim()
      .min(1, t.projects.validation.descriptionRequired)
      .max(140, t.projects.validation.descriptionMax),
    accentColor: z.enum(['indigo', 'emerald', 'amber']),
  });
}

export type CreateProjectFormValues = z.infer<ReturnType<typeof createProjectSchema>>;
