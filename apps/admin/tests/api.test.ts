import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { sha256 } from '../src/server/lib/crypto';
import { sessions } from '../src/server/db/schema';
import type { ProjectDto, SettingsDto, UserDto } from '../src/shared/types';
import { cookieToken, createTestContext, jsonRequest, SETUP_TOKEN, sessionCookie } from './helpers';
import type { TestContext } from './helpers';

const ADMIN_PASSWORD = 'initial-password-123';
const NEW_PASSWORD = 'new-password-456';

const setupBody = {
	setupToken: SETUP_TOKEN,
	adminName: 'Earl Tacogdoy',
	email: 'admin@example.com',
	password: ADMIN_PASSWORD,
	siteName: 'Earl Tacogdoy',
	role: 'Software Engineer',
	description: 'A developer focused on websites and mobile applications.',
	location: 'Remote / Worldwide',
	siteUrl: 'https://example.com/'
};

const projectBody = {
	slug: 'monolith',
	title: 'Monolith',
	year: '2026',
	category: 'Identity / Web',
	summary: 'A monolithic identity and digital home for an architecture practice.',
	role: 'Design & Development',
	services: ['Brand system', 'Web development'],
	pattern: 'stack',
	body: ['First paragraph.', 'Second paragraph.'],
	published: true,
	featured: true
};

let ctx: TestContext;
let cookie = '';
let projectId = '';
let hiddenProjectId = '';

async function createProject(body: Record<string, unknown>, headers = authHeaders()) {
	return ctx.app.request('/api/projects', jsonRequest(body, { headers }));
}

function authHeaders(): Record<string, string> {
	return { cookie };
}

describe('admin API', () => {
	beforeAll(() => {
		ctx = createTestContext();
	});

	afterAll(() => {
		ctx.cleanup();
	});

	describe('setup', () => {
		it('reports that setup is required', async () => {
			const res = await ctx.app.request('/api/setup/status');
			expect(res.status).toBe(200);
			expect(await res.json()).toEqual({ initialized: false, setupRequired: true });
		});

		it('serves an empty public site before setup', async () => {
			const res = await ctx.app.request('/api/public/site');
			expect(res.status).toBe(200);

			const body = (await res.json()) as {
				initialized: boolean;
				settings: SettingsDto;
				projects: ProjectDto[];
			};

			expect(body.initialized).toBe(false);
			expect(body.settings.name).toBe('');
			expect(body.settings.design.showHero).toBe(true);
			expect(body.projects).toEqual([]);

			const settings = await ctx.app.request('/api/public/settings');
			expect(settings.status).toBe(200);
		});

		it('rejects an invalid setup token', async () => {
			const res = await ctx.app.request(
				'/api/setup',
				jsonRequest({ ...setupBody, setupToken: 'wrong-token-1234567890' })
			);
			expect(res.status).toBe(403);
		});

		it('creates the admin and signs in', async () => {
			const res = await ctx.app.request('/api/setup', jsonRequest(setupBody));
			expect(res.status).toBe(201);

			const body = (await res.json()) as { user: UserDto };
			expect(body.user.name).toBe('Earl Tacogdoy');
			expect(body.user.email).toBe('admin@example.com');

			cookie = sessionCookie(res);
			expect(cookie).toContain('admin_session=');

			const status = await ctx.app.request('/api/setup/status');
			expect(await status.json()).toEqual({ initialized: true, setupRequired: false });
		});

		it('cannot run setup a second time', async () => {
			const res = await ctx.app.request('/api/setup', jsonRequest(setupBody));
			expect(res.status).toBe(409);
		});
	});

	describe('authentication', () => {
		it('requires a session for private endpoints', async () => {
			const res = await ctx.app.request('/api/settings');
			expect(res.status).toBe(401);
		});

		it('returns the current user for a valid session', async () => {
			const res = await ctx.app.request('/api/auth/me', { headers: authHeaders() });
			expect(res.status).toBe(200);

			const body = (await res.json()) as { user: UserDto };
			expect(body.user.email).toBe('admin@example.com');
		});

		it('rejects an incorrect password', async () => {
			const res = await ctx.app.request(
				'/api/auth/login',
				jsonRequest({ email: 'admin@example.com', password: 'not-the-password' })
			);
			expect(res.status).toBe(401);
		});

		it('creates a fresh session on login', async () => {
			const res = await ctx.app.request(
				'/api/auth/login',
				jsonRequest({ email: 'ADMIN@example.com', password: ADMIN_PASSWORD })
			);
			expect(res.status).toBe(200);
			expect(sessionCookie(res)).toContain('admin_session=');
		});

		it('rejects a cross-site mutation', async () => {
			const res = await ctx.app.request(
				'/api/projects',
				jsonRequest(projectBody, {
					headers: {
						...authHeaders(),
						origin: 'https://evil.example'
					}
				})
			);
			expect(res.status).toBe(403);
		});

		it('allows a same-origin mutation', async () => {
			const res = await ctx.app.request(
				'/api/projects',
				jsonRequest(projectBody, {
					headers: {
						...authHeaders(),
						origin: 'http://localhost'
					}
				})
			);
			expect(res.status).toBe(201);

			const project = (await res.json()) as ProjectDto;
			projectId = project.id;
			expect(project.slug).toBe('monolith');
			expect(project.index).toBe('01');
		});
	});

	describe('settings', () => {
		it('returns the default settings', async () => {
			const res = await ctx.app.request('/api/settings', { headers: authHeaders() });
			expect(res.status).toBe(200);

			const settings = (await res.json()) as SettingsDto;
			expect(settings.name).toBe('Earl Tacogdoy');
			expect(settings.siteUrl).toBe('https://example.com');
			expect(settings.design.showHero).toBe(true);
			expect(settings.socials).toEqual([]);
		});

		it('updates details, visibility toggles and social links', async () => {
			const res = await ctx.app.request(
				'/api/settings',
				jsonRequest(
					{
						name: 'Earl T.',
						role: 'Product Engineer',
						description: 'Updated description.',
						email: 'HELLO@example.com',
						location: 'Manila',
						availability: 'Open for select projects',
						siteUrl: 'https://portfolio.example.com///',
						socials: [
							{ label: 'GitHub', url: 'https://github.com/example' },
							{ label: 'LinkedIn', url: 'https://linkedin.com/in/example' }
						],
						design: {
							showMarquee: false,
							showBusinessCard: false,
							showAvailability: false
						}
					},
					{ method: 'PATCH', headers: authHeaders() }
				)
			);
			expect(res.status).toBe(200);

			const settings = (await res.json()) as SettingsDto;
			expect(settings.name).toBe('Earl T.');
			expect(settings.email).toBe('hello@example.com');
			expect(settings.siteUrl).toBe('https://portfolio.example.com');
			expect(settings.design.showHero).toBe(true);
			expect(settings.design.showMarquee).toBe(false);
			expect(settings.design.showBusinessCard).toBe(false);
			expect(settings.socials).toHaveLength(2);
		});

		it('rejects an empty update', async () => {
			const res = await ctx.app.request(
				'/api/settings',
				jsonRequest({}, { method: 'PATCH', headers: authHeaders() })
			);
			expect(res.status).toBe(400);
		});

		it('exposes public settings without authentication', async () => {
			const res = await ctx.app.request('/api/public/settings');
			expect(res.status).toBe(200);
			expect(res.headers.get('access-control-allow-origin')).toBe('*');
			expect(res.headers.get('cache-control')).toContain('public');
			expect(((await res.json()) as SettingsDto).name).toBe('Earl T.');
		});
	});

	describe('projects', () => {
		it('creates a hidden project', async () => {
			const res = await ctx.app.request(
				'/api/projects',
				jsonRequest(
					{
						...projectBody,
						slug: 'afterdark',
						title: 'Afterdark',
						published: false,
						featured: false
					},
					{ headers: authHeaders() }
				)
			);
			expect(res.status).toBe(201);

			const project = (await res.json()) as ProjectDto;
			hiddenProjectId = project.id;
			expect(project.published).toBe(false);
		});

		it('lists every project for the admin', async () => {
			const res = await ctx.app.request('/api/projects', { headers: authHeaders() });
			expect(res.status).toBe(200);

			const body = (await res.json()) as { projects: ProjectDto[] };
			expect(body.projects).toHaveLength(2);
		});

		it('exposes only published projects publicly', async () => {
			const list = await ctx.app.request('/api/public/projects');
			const body = (await list.json()) as { projects: ProjectDto[] };
			expect(body.projects).toHaveLength(1);
			expect(body.projects[0]?.slug).toBe('monolith');

			const hidden = await ctx.app.request('/api/public/projects/afterdark');
			expect(hidden.status).toBe(404);

			const visible = await ctx.app.request('/api/public/projects/monolith');
			expect(visible.status).toBe(200);
		});

		it('shows a hidden project by publishing it', async () => {
			const res = await ctx.app.request(
				`/api/projects/${hiddenProjectId}`,
				jsonRequest({ published: true }, { method: 'PATCH', headers: authHeaders() })
			);
			expect(res.status).toBe(200);

			const list = await ctx.app.request('/api/public/projects');
			const body = (await list.json()) as { projects: ProjectDto[] };
			expect(body.projects.map((project) => project.slug)).toEqual(['monolith', 'afterdark']);
		});

		it('edits a project', async () => {
			const res = await ctx.app.request(
				`/api/projects/${projectId}`,
				jsonRequest({ title: 'Monolith v2' }, { method: 'PATCH', headers: authHeaders() })
			);
			expect(res.status).toBe(200);
			expect(((await res.json()) as ProjectDto).title).toBe('Monolith v2');
		});

		it('rejects a duplicate slug', async () => {
			const res = await createProject({ ...projectBody, title: 'Duplicate' });
			expect(res.status).toBe(409);
		});

		it('rejects an invalid slug', async () => {
			const res = await createProject({ ...projectBody, slug: 'Not A Slug' });
			expect(res.status).toBe(400);
		});

		it('returns the combined public site payload', async () => {
			const res = await ctx.app.request('/api/public/site');
			expect(res.status).toBe(200);

			const body = (await res.json()) as {
				settings: SettingsDto;
				projects: ProjectDto[];
			};
			expect(body.settings.name).toBe('Earl T.');
			expect(body.projects).toHaveLength(2);
		});

		it('deletes a project', async () => {
			const res = await ctx.app.request(`/api/projects/${hiddenProjectId}`, {
				method: 'DELETE',
				headers: authHeaders()
			});
			expect(res.status).toBe(200);

			const missing = await ctx.app.request(`/api/projects/${hiddenProjectId}`, {
				headers: authHeaders()
			});
			expect(missing.status).toBe(404);
		});
	});

	describe('sessions and password changes', () => {
		it('expires an invalidated session', async () => {
			const login = await ctx.app.request(
				'/api/auth/login',
				jsonRequest({ email: 'admin@example.com', password: ADMIN_PASSWORD })
			);
			const expiringCookie = sessionCookie(login);
			const token = cookieToken(expiringCookie);

			ctx.database.db
				.update(sessions)
				.set({ expiresAt: new Date(Date.now() - 1000) })
				.where(eq(sessions.id, sha256(token)))
				.run();

			const me = await ctx.app.request('/api/auth/me', {
				headers: { cookie: expiringCookie }
			});
			expect(me.status).toBe(401);

			const stored = ctx.database.db
				.select()
				.from(sessions)
				.where(eq(sessions.id, sha256(token)))
				.get();
			expect(stored).toBeUndefined();
		});

		it('changes the password and revokes other sessions', async () => {
			const secondLogin = await ctx.app.request(
				'/api/auth/login',
				jsonRequest({ email: 'admin@example.com', password: ADMIN_PASSWORD })
			);
			const secondCookie = sessionCookie(secondLogin);

			const change = await ctx.app.request(
				'/api/auth/password',
				jsonRequest(
					{ currentPassword: ADMIN_PASSWORD, newPassword: NEW_PASSWORD },
					{ method: 'PATCH', headers: authHeaders() }
				)
			);
			expect(change.status).toBe(200);

			const currentSession = await ctx.app.request('/api/auth/me', {
				headers: authHeaders()
			});
			expect(currentSession.status).toBe(200);

			const revoked = await ctx.app.request('/api/auth/me', {
				headers: { cookie: secondCookie }
			});
			expect(revoked.status).toBe(401);

			const oldPassword = await ctx.app.request(
				'/api/auth/login',
				jsonRequest({ email: 'admin@example.com', password: ADMIN_PASSWORD })
			);
			expect(oldPassword.status).toBe(401);

			const newPassword = await ctx.app.request(
				'/api/auth/login',
				jsonRequest({ email: 'admin@example.com', password: NEW_PASSWORD })
			);
			expect(newPassword.status).toBe(200);
		});

		it('logs out and invalidates the cookie', async () => {
			const logout = await ctx.app.request('/api/auth/logout', {
				method: 'POST',
				headers: authHeaders()
			});
			expect(logout.status).toBe(200);

			const me = await ctx.app.request('/api/auth/me', { headers: authHeaders() });
			expect(me.status).toBe(401);
		});
	});

	describe('health', () => {
		it('reports service health', async () => {
			const res = await ctx.app.request('/api/health');
			expect(res.status).toBe(200);
			expect(await res.json()).toMatchObject({
				ok: true,
				service: 'admin',
				initialized: true
			});
		});
	});
});
