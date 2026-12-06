import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export function randomToken(bytes = 32): string {
	return randomBytes(bytes).toString('base64url');
}

export function sha256(value: string): string {
	return createHash('sha256').update(value).digest('hex');
}

/**
 * Compares two strings without leaking their length or content through
 * timing. Both values are hashed first so the comparison is always
 * between two fixed-length buffers.
 */
export function safeEqual(a: string, b: string): boolean {
	const left = Buffer.from(sha256(a), 'hex');
	const right = Buffer.from(sha256(b), 'hex');
	return timingSafeEqual(left, right);
}
