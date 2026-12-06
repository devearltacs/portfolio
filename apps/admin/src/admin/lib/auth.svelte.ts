import type { UserDto } from '$shared/types';
import { api, errorMessage } from './api';

export type AuthStatus = 'loading' | 'setup' | 'anonymous' | 'authenticated';

export interface SetupInputDto {
	setupToken: string;
	adminName: string;
	email: string;
	password: string;
	siteName: string;
	role: string;
	description: string;
	location: string;
	siteUrl: string;
}

export const auth = $state<{
	status: AuthStatus;
	user: UserDto | null;
	error: string | null;
}>({
	status: 'loading',
	user: null,
	error: null
});

export async function initializeAuth(): Promise<void> {
	auth.error = null;

	try {
		const statusResponse = await api.setup.status.$get();
		if (!statusResponse.ok) {
			auth.status = 'anonymous';
			auth.user = null;
			auth.error = await errorMessage(statusResponse);
			return;
		}

		const setupStatus = await statusResponse.json();
		if (!setupStatus.initialized) {
			auth.status = 'setup';
			auth.user = null;
			return;
		}

		const meResponse = await api.auth.me.$get();
		if (meResponse.ok) {
			const body = await meResponse.json();
			auth.user = body.user;
			auth.status = 'authenticated';
			return;
		}

		auth.status = 'anonymous';
		auth.user = null;

		if (meResponse.status !== 401) {
			auth.error = await errorMessage(meResponse);
		}
	} catch {
		auth.status = 'anonymous';
		auth.user = null;
		auth.error = 'Unable to reach the admin API. Is the server running?';
	}
}

export async function login(email: string, password: string): Promise<string | null> {
	try {
		const response = await api.auth.login.$post({ json: { email, password } });
		if (!response.ok) return errorMessage(response);

		const body = (await response.json()) as { user: UserDto };
		auth.user = body.user;
		auth.status = 'authenticated';
		auth.error = null;
		return null;
	} catch {
		return 'Unable to reach the API. Check the server and try again.';
	}
}

export async function completeSetup(input: SetupInputDto): Promise<string | null> {
	try {
		const response = await api.setup.$post({ json: input });
		if (!response.ok) return errorMessage(response);

		const body = (await response.json()) as { user: UserDto };
		auth.user = body.user;
		auth.status = 'authenticated';
		auth.error = null;
		return null;
	} catch {
		return 'Unable to reach the API. Check the server and try again.';
	}
}

export async function logout(): Promise<void> {
	try {
		await api.auth.logout.$post();
	} catch {
		// Clearing local state is enough even if the request fails.
	}

	auth.user = null;
	auth.status = 'anonymous';
	auth.error = null;
}

export function expireSession(): void {
	auth.user = null;
	auth.status = 'anonymous';
	auth.error = 'Your session expired. Please sign in again.';
}
