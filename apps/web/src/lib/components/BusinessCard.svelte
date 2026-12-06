<script lang="ts">
	import { onMount } from 'svelte';
	import type { SettingsDto } from '@portfolio/content';
	import Mark from './Mark.svelte';

	interface Props {
		site: SettingsDto;
	}

	let { site }: Props = $props();

	interface Identity {
		firstName: string;
		lastName: string;
		role: string;
		email: string;
		phone: string;
		location: string;
		website: string;
		handle: string;
		availability: string;
	}

	const firstNames = [
		'Mira',
		'Elias',
		'Noor',
		'Sana',
		'Theo',
		'Ines',
		'Kai',
		'Lena',
		'Omar',
		'Rae',
		'Jonas',
		'Yuki',
		'Ada',
		'Milo',
		'Nia',
		'Rune'
	] as const;
	const lastNames = [
		'Voss',
		'Navarro',
		'Okafor',
		'Lindqvist',
		'Mercer',
		'Haddad',
		'Sato',
		'Brandt',
		'Alvarez',
		'Keller',
		'Moreau',
		'Vega',
		'Fischer',
		'Osei'
	] as const;
	const roles = [
		'Design Engineer',
		'Product Designer',
		'Creative Developer',
		'Interaction Designer',
		'Art Director',
		'Frontend Architect'
	] as const;
	const locations = [
		'Berlin, DE',
		'Lisbon, PT',
		'Brooklyn, US',
		'Seoul, KR',
		'Copenhagen, DK',
		'Mexico City, MX',
		'London, UK',
		'Tokyo, JP'
	] as const;
	const domains = ['studio', 'works', 'design', 'lab', 'type'] as const;
	const availabilities = [
		'Available Q3',
		'Booking 2026',
		'Open for select work',
		'Currently booking'
	] as const;
	const barcode = [2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3] as const;

	function splitName(name: string): [string, string] {
		const parts = name.trim().split(/\s+/).filter(Boolean);
		const first = parts.shift() ?? name;
		return [first, parts.join(' ')];
	}

	function websiteFromUrl(url: string): string {
		try {
			return new URL(url).host;
		} catch {
			return url.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
		}
	}

	function identityFromSite(settings: SettingsDto): Identity {
		const [firstName, lastName] = splitName(settings.name);

		return {
			firstName,
			lastName,
			role: settings.role,
			email: settings.email,
			phone: phoneNumber(),
			location: settings.location,
			website: websiteFromUrl(settings.siteUrl),
			handle: `@${settings.name.toLowerCase().replace(/[^a-z0-9]+/g, '')}`,
			availability: settings.availability
		};
	}

	function pick<T>(items: readonly T[]): T {
		const value = items[Math.floor(Math.random() * items.length)];
		if (value === undefined) throw new Error('Cannot pick from an empty list');
		return value;
	}

	function phoneNumber(): string {
		const digits = Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)).join('');
		return `+1 415 ${digits.slice(0, 3)} ${digits.slice(3)}`;
	}

	// The card starts from the admin-backed identity; "Shuffle" is a playful
	// local override that does not affect the site content.
	// svelte-ignore state_referenced_locally
	let identity = $state<Identity>(identityFromSite(site));
	let flipped = $state(false);
	let tiltX = $state(0);
	let tiltY = $state(0);
	let glareX = $state(50);
	let glareY = $state(50);
	let canTilt = $state(false);

	onMount(() => {
		const finePointer = window.matchMedia('(pointer: fine)').matches;
		const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		canTilt = finePointer && !reduceMotion;
	});

	function handleMove(event: PointerEvent) {
		if (!canTilt || event.pointerType !== 'mouse') return;
		const target = event.currentTarget;
		if (!(target instanceof HTMLElement)) return;

		const rect = target.getBoundingClientRect();
		const px = (event.clientX - rect.left) / rect.width - 0.5;
		const py = (event.clientY - rect.top) / rect.height - 0.5;

		tiltX = -py * 12;
		tiltY = px * 16;
		glareX = (px + 0.5) * 100;
		glareY = (py + 0.5) * 100;
	}

	function resetTilt() {
		tiltX = 0;
		tiltY = 0;
		glareX = 50;
		glareY = 50;
	}

	function shuffle() {
		const firstName = pick(firstNames);
		const lastName = pick(lastNames);
		const domain = `${lastName.toLowerCase()}.${pick(domains)}`;

		identity = {
			firstName,
			lastName,
			role: pick(roles),
			email: `${firstName.toLowerCase()}@${domain}`,
			phone: phoneNumber(),
			location: pick(locations),
			website: domain,
			handle: `@${firstName.toLowerCase()}${lastName.toLowerCase()}`,
			availability: pick(availabilities)
		};
		flipped = false;
	}
</script>

<div class="flex flex-col gap-6">
	<div
		class="card-scene mx-auto w-full max-w-[620px]"
		role="group"
		aria-label="Interactive business card preview"
		style={`--rx:${tiltX}deg; --ry:${tiltY}deg; --flip:${flipped ? 180 : 0}deg; --gx:${glareX}%; --gy:${glareY}%;`}
		onpointermove={handleMove}
		onpointerleave={resetTilt}
	>
		<div class="card-stack" aria-hidden="true">
			<div class="stack-sheet stack-sheet-1"></div>
			<div class="stack-sheet stack-sheet-2"></div>
			<div class="stack-sheet stack-sheet-3"></div>
		</div>

		<div class="card-flip">
			<div class="card-tilt">
				<div class="card-face card-front" aria-hidden={flipped}>
					<div class="flex h-full flex-col justify-between p-5 sm:p-7 md:p-8">
						<div class="flex items-start justify-between gap-4">
							<div class="flex items-center gap-3">
								<span class="grid size-9 place-items-center bg-ink text-paper">
									<Mark class="size-5" />
								</span>
								<span class="font-mono text-[8px] tracking-[0.24em] uppercase">
									Portfolio / {new Date().getFullYear()}
								</span>
							</div>
							<span class="font-mono text-[8px] tracking-[0.24em] text-ink/65 uppercase">
								ID — {identity.firstName.charAt(0)}{identity.lastName.charAt(0)}
							</span>
						</div>

						<div>
							<p class="font-mono text-[8px] tracking-[0.24em] text-ink/65 uppercase">
								{identity.role}
							</p>
							<h3
								class="mt-2 text-[clamp(1.9rem,5.2vw,3.6rem)] leading-[0.88] font-medium tracking-[-0.055em]"
							>
								<span class="block">{identity.firstName}</span>
								<span class="block">{identity.lastName}</span>
							</h3>
						</div>

						<div class="flex items-end justify-between gap-4">
							<div class="space-y-1">
								<p class="font-mono text-[8px] tracking-[0.24em] text-ink/65 uppercase">Based in</p>
								<p class="text-xs font-medium">{identity.location}</p>
							</div>
							<div class="text-right">
								<p class="font-mono text-[8px] tracking-[0.24em] text-ink/65 uppercase">
									{identity.availability}
								</p>
								<p class="mt-1 text-xs font-medium">{identity.website}</p>
							</div>
						</div>
					</div>
					<div class="sheen" aria-hidden="true"></div>
				</div>

				<div class="card-face card-back" aria-hidden={!flipped}>
					<div class="flex h-full flex-col justify-between p-5 sm:p-7 md:p-8">
						<div class="flex items-start justify-between gap-4">
							<p class="font-mono text-[8px] tracking-[0.24em] text-paper/55 uppercase">Contact</p>
							<p class="font-mono text-[8px] tracking-[0.24em] text-paper/55 uppercase">
								{identity.handle}
							</p>
						</div>

						<dl class="grid grid-cols-2 gap-x-5 gap-y-3 sm:gap-x-8 sm:gap-y-4">
							<div>
								<dt class="font-mono text-[7px] tracking-[0.24em] text-paper/60 uppercase">
									Email
								</dt>
								<dd class="mt-1 text-[10px] font-medium break-all sm:text-xs">{identity.email}</dd>
							</div>
							<div>
								<dt class="font-mono text-[7px] tracking-[0.24em] text-paper/60 uppercase">
									Phone
								</dt>
								<dd class="mt-1 text-[10px] font-medium sm:text-xs">{identity.phone}</dd>
							</div>
							<div>
								<dt class="font-mono text-[7px] tracking-[0.24em] text-paper/60 uppercase">Web</dt>
								<dd class="mt-1 text-[10px] font-medium break-all sm:text-xs">
									{identity.website}
								</dd>
							</div>
							<div>
								<dt class="font-mono text-[7px] tracking-[0.24em] text-paper/60 uppercase">City</dt>
								<dd class="mt-1 text-[10px] font-medium sm:text-xs">{identity.location}</dd>
							</div>
						</dl>

						<div class="flex items-end justify-between gap-6 border-t border-paper/15 pt-3">
							<div>
								<p class="text-xs font-medium">{identity.firstName} {identity.lastName}</p>
								<p class="font-mono text-[7px] tracking-[0.24em] text-paper/65 uppercase">
									{identity.role}
								</p>
							</div>
							<div class="flex h-7 items-end gap-[3px]" aria-hidden="true">
								{#each barcode as width, i (i)}
									<span
										class="block bg-paper"
										style={`width:${width}px;height:${i % 3 === 0 ? 100 : 68}%`}
									></span>
								{/each}
							</div>
						</div>
					</div>
					<div class="back-glow" aria-hidden="true"></div>
				</div>
			</div>
		</div>
	</div>

	<p class="sr-only" aria-live="polite">
		{identity.firstName}
		{identity.lastName}, {identity.role}, {identity.email}
	</p>

	<div class="mx-auto flex w-full max-w-[620px] flex-wrap items-center justify-between gap-4">
		<button
			type="button"
			onclick={() => (flipped = !flipped)}
			class="group inline-flex items-center gap-2 border-b border-paper/25 pb-1 font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:border-paper hover:text-paper"
		>
			{flipped ? 'Show front' : 'Flip card'}
			<span class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
				→
			</span>
		</button>
		<button
			type="button"
			onclick={shuffle}
			class="group inline-flex items-center gap-2 border-b border-paper/25 pb-1 font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:border-paper hover:text-paper"
		>
			Shuffle identity
			<span class="transition-transform duration-300 group-hover:rotate-90" aria-hidden="true">
				↻
			</span>
		</button>
	</div>
</div>

<style>
	.card-scene {
		position: relative;
		container-type: inline-size;
		perspective: 1400px;
		touch-action: manipulation;
	}

	.card-stack,
	.card-face {
		position: absolute;
		inset: 0;
	}

	/* The front face sits in normal flow so its content sets the card height,
	   which keeps the ratio correct at every breakpoint without clipping. */
	.card-flip,
	.card-tilt {
		position: relative;
	}

	.card-stack {
		transform-style: preserve-3d;
	}

	.stack-sheet {
		position: absolute;
		inset: 0;
		border-radius: 14px;
		border: 1px solid rgba(242, 242, 239, 0.14);
		background: rgba(242, 242, 239, 0.03);
	}

	.stack-sheet-1 {
		transform: translate3d(0, 10px, -30px) rotate(-1.2deg);
	}

	.stack-sheet-2 {
		transform: translate3d(0, 20px, -60px) rotate(1.4deg);
		opacity: 0.7;
	}

	.stack-sheet-3 {
		transform: translate3d(0, 30px, -90px) rotate(-2deg);
		opacity: 0.4;
	}

	.card-flip {
		transform: rotateY(var(--flip));
		transform-style: preserve-3d;
		transition: transform 800ms cubic-bezier(0.16, 1, 0.3, 1);
	}

	.card-tilt {
		transform: rotateX(var(--rx)) rotateY(var(--ry));
		transform-style: preserve-3d;
		transition: transform 120ms ease-out;
	}

	.card-face {
		overflow: hidden;
		border-radius: 14px;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}

	.card-front {
		position: relative;
		/* Preferred business-card ratio; content can still push the card taller. */
		min-height: 60.6cqw;
		background: #f2f2ef;
		color: #050505;
		box-shadow:
			0 0 0 1px rgba(242, 242, 239, 0.55),
			0 30px 80px -30px rgba(242, 242, 239, 0.28),
			0 50px 100px -50px rgba(0, 0, 0, 0.9);
	}

	.card-back {
		background: #0a0a0a;
		color: #f2f2ef;
		border: 1px solid rgba(242, 242, 239, 0.4);
		transform: rotateY(180deg);
		box-shadow: 0 30px 80px -30px rgba(242, 242, 239, 0.16);
	}

	.sheen,
	.back-glow {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}

	.sheen {
		background: radial-gradient(circle at var(--gx) var(--gy), rgba(0, 0, 0, 0.1), transparent 45%);
		opacity: 0.7;
	}

	.back-glow {
		background: radial-gradient(
			circle at var(--gx) var(--gy),
			rgba(242, 242, 239, 0.1),
			transparent 50%
		);
	}
</style>
