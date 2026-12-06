import { z } from 'zod';
import { emailSchema, passwordSchema, urlOrEmptySchema } from './common';

export const loginSchema = z.object({
	email: emailSchema,
	password: z.string().min(1).max(200)
});

export const changePasswordSchema = z
	.object({
		currentPassword: z.string().min(1).max(200),
		newPassword: passwordSchema
	})
	.refine((value) => value.currentPassword !== value.newPassword, {
		message: 'Choose a password that is different from the current one.',
		path: ['newPassword']
	});

export const setupSchema = z.object({
	setupToken: z.string().min(1).max(200),
	adminName: z.string().trim().min(1).max(120),
	email: emailSchema,
	password: passwordSchema,
	siteName: z.string().trim().min(1).max(120),
	role: z.string().trim().min(1).max(120),
	description: z.string().trim().min(1).max(1000),
	location: z.string().trim().max(200).default(''),
	siteUrl: urlOrEmptySchema.default('')
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type SetupInput = z.infer<typeof setupSchema>;
