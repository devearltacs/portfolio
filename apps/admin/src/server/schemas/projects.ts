import { z } from 'zod';
import { COVER_PATTERNS } from '../../shared/constants';
import { slugSchema, urlOrEmptySchema } from './common';

const stringList = (maxItems: number, maxLength: number) =>
	z.array(z.string().trim().min(1).max(maxLength)).max(maxItems);

const baseProjectFields = {
	slug: slugSchema,
	title: z.string().trim().min(1).max(120),
	year: z.string().trim().min(1).max(20),
	category: z.string().trim().min(1).max(80),
	summary: z.string().trim().min(1).max(500),
	role: z.string().trim().min(1).max(120),
	client: z.string().trim().max(120),
	duration: z.string().trim().max(80),
	services: stringList(20, 80),
	pattern: z.enum(COVER_PATTERNS),
	body: stringList(50, 5000),
	url: urlOrEmptySchema,
	repository: urlOrEmptySchema,
	published: z.boolean(),
	featured: z.boolean(),
	sortOrder: z.number().int().min(0).max(1_000_000)
};

export const projectCreateSchema = z.object({
	...baseProjectFields,
	client: baseProjectFields.client.default(''),
	duration: baseProjectFields.duration.default(''),
	services: baseProjectFields.services.default([]),
	body: baseProjectFields.body.default([]),
	url: baseProjectFields.url.default(''),
	repository: baseProjectFields.repository.default(''),
	published: baseProjectFields.published.default(true),
	featured: baseProjectFields.featured.default(false),
	sortOrder: baseProjectFields.sortOrder.optional()
});

export const projectUpdateSchema = z
	.object(baseProjectFields)
	.partial()
	.refine((value) => Object.keys(value).length > 0, {
		message: 'Provide at least one field to update.'
	});

export const projectIdParamSchema = z.object({ id: z.uuid() });
export const projectSlugParamSchema = z.object({ slug: slugSchema });

export const publicProjectsQuerySchema = z.object({
	featured: z.enum(['true', 'false']).optional(),
	limit: z.coerce.number().int().min(1).max(100).optional()
});

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;
export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;
