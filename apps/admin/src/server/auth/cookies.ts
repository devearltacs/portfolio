import type { Context } from 'hono';
import { deleteCookie, setCookie } from 'hono/cookie';
import type { AppConfig } from '../env';

export const SESSION_COOKIE = 'admin_session';

export function setSessionCookie(c: Context, token: string, config: AppConfig): void {
	setCookie(c, SESSION_COOKIE, token, {
		httpOnly: true,
		secure: config.cookieSecure,
		sameSite: 'Lax',
		path: '/',
		maxAge: config.sessionTtlHours * 60 * 60
	});
}

export function clearSessionCookie(c: Context, config: AppConfig): void {
	deleteCookie(c, SESSION_COOKIE, {
		httpOnly: true,
		secure: config.cookieSecure,
		sameSite: 'Lax',
		path: '/'
	});
}
