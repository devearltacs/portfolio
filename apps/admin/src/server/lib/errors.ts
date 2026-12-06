import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';

export interface ErrorDetail {
	path: string;
	message: string;
}

export interface ErrorPayload {
	error: {
		code: string;
		message: string;
		issues?: ErrorDetail[];
	};
}

export function errorBody(code: string, message: string, issues?: ErrorDetail[]): ErrorPayload {
	return {
		error: {
			code,
			message,
			...(issues ? { issues } : {})
		}
	};
}

export function jsonError(
	c: Context,
	status: ContentfulStatusCode,
	code: string,
	message: string,
	issues?: ErrorDetail[]
) {
	return c.json(errorBody(code, message, issues), status);
}

interface ZodIssueLike {
	path: ReadonlyArray<PropertyKey>;
	message: string;
}

export function zodIssues(error: { issues: ReadonlyArray<ZodIssueLike> }): ErrorDetail[] {
	return error.issues.map((issue) => ({
		path: issue.path.map(String).join('.'),
		message: issue.message
	}));
}
