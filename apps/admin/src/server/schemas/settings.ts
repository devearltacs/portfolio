import { z } from 'zod';
import { emailSchema, urlOrEmptySchema } from './common';

export const socialLinkSchema = z.object({
	label: z.string().trim().min(1).max(40),
	url: z.url().max(500)
});

export const designSchema = z.object({
	showHero: z.boolean(),
	showMarquee: z.boolean(),
	showProjects: z.boolean(),
	showAbout: z.boolean(),
	showBusinessCard: z.boolean(),
	showContact: z.boolean(),
	showSocialLinks: z.boolean(),
	showAvailability: z.boolean()
});

export const settingsPatchSchema = z
	.object({
		name: z.string().trim().min(1).max(120).optional(),
		role: z.string().trim().min(1).max(120).optional(),
		description: z.string().trim().min(1).max(1000).optional(),
		email: emailSchema.optional(),
		location: z.string().trim().max(200).optional(),
		availability: z.string().trim().max(200).optional(),
		siteUrl: urlOrEmptySchema.optional(),
		socials: z.array(socialLinkSchema).max(20).optional(),
		design: designSchema.partial().optional()
	})
	.refine((value) => Object.keys(value).length > 0, {
		message: 'Provide at least one setting to update.'
	});

export type SettingsPatchInput = z.infer<typeof settingsPatchSchema>;
