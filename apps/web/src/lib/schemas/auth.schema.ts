import { z } from 'zod';
import type { TranslationDictionary } from '@/i18n/types';

export function createLoginSchema(t: TranslationDictionary) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, t.auth.validation.emailRequired)
      .email(t.auth.validation.emailInvalid),
    password: z
      .string()
      .min(1, t.auth.validation.passwordRequired)
      .min(8, t.auth.validation.passwordMin),
  });
}

export function createRegisterSchema(t: TranslationDictionary) {
  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, t.auth.validation.nameRequired)
        .min(2, t.auth.validation.nameMin)
        .max(80, t.auth.validation.nameMax),
      email: z
        .string()
        .trim()
        .min(1, t.auth.validation.emailRequired)
        .email(t.auth.validation.emailInvalid),
      password: z
        .string()
        .min(1, t.auth.validation.passwordRequired)
        .min(8, t.auth.validation.passwordMin),
      confirmPassword: z
        .string()
        .min(1, t.auth.validation.confirmPasswordRequired),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t.auth.validation.passwordsMismatch,
      path: ['confirmPassword'],
    });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;
