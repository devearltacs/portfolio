import { zValidator } from '@hono/zod-validator';
import type { ZodType } from 'zod';
import { jsonError, zodIssues } from './errors';

export function jsonBody<T extends ZodType>(schema: T) {
	return zValidator('json', schema, (result, c) => {
		if (!result.success) {
			return jsonError(
				c,
				400,
				'VALIDATION_ERROR',
				'Invalid request body.',
				zodIssues(result.error)
			);
		}

		return undefined;
	});
}

export function queryParams<T extends ZodType>(schema: T) {
	return zValidator('query', schema, (result, c) => {
		if (!result.success) {
			return jsonError(
				c,
				400,
				'VALIDATION_ERROR',
				'Invalid query parameters.',
				zodIssues(result.error)
			);
		}

		return undefined;
	});
}

export function pathParams<T extends ZodType>(schema: T) {
	return zValidator('param', schema, (result, c) => {
		if (!result.success) {
			return jsonError(
				c,
				400,
				'VALIDATION_ERROR',
				'Invalid path parameters.',
				zodIssues(result.error)
			);
		}

		return undefined;
	});
}
