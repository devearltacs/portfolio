import { z } from 'zod';

export const slugSchema = z
	.string()
	.trim()
	.min(1)
	.max(80)
	.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.');

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(200));

export const passwordSchema = z
	.string()
	.min(10, 'Use at least 10 characters.')
	.max(200, 'Use at most 200 characters.');

export const urlOrEmptySchema = z
	.union([z.literal(''), z.url().max(500)])
	.transform((value) => (value === '' ? '' : value.replace(/\/+$/, '')));

export const idSchema = z.uuid();
