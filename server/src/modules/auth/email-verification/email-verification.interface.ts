import type { z } from 'zod';
import type { verifyEmailSchema } from './email-verification.schema';

export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>;
