<script lang="ts">
	import { resolve } from '$app/paths';
	import BusinessCard from '#lib/components/BusinessCard.svelte';
	import Seo from '#lib/components/Seo.svelte';
	import { site } from '#lib/config';
</script>

<Seo
	title="About"
	description="About the studio and a business card in three dimensions. Lorem ipsum dolor sit amet, consectetur adipiscing elit."
/>

<div class="animate-rise">
	<header class="border-b border-line pb-6">
		<p class="eyebrow">About — 03</p>
		<div class="mt-6 flex flex-wrap items-end justify-between gap-6">
			<h1 class="text-[clamp(3.25rem,12vw,10rem)] leading-[0.82] font-medium tracking-[-0.055em]">
				About
			</h1>
			<p class="max-w-sm text-sm leading-relaxed text-balance text-muted">
				Lorem ipsum dolor sit amet, consectetur adipiscing elit. A business card, in three
				dimensions.
			</p>
		</div>
	</header>

	<section class="mt-12 grid gap-12 md:mt-16 md:grid-cols-[1fr_1.15fr] md:items-start">
		<div class="max-w-md">
			<p class="eyebrow">Profile</p>
			<p class="mt-4 text-lg leading-relaxed text-paper/80">
				Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo sed lorem
				tincidunt aliquam. Nulla facilisi. Curabitur non risus at libero fermentum faucibus.
			</p>
			<p class="mt-4 text-sm leading-relaxed text-muted">
				Vivamus lacinia odio vitae vestibulum vestibulum. Sed posuere consectetur est at lobortis.
				Donec ullamcorper nulla non metus auctor fringilla.
			</p>

			<div class="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-6">
				<div>
					<p class="eyebrow">Based in</p>
					<p class="mt-2 text-sm">{site.location}</p>
				</div>
				<div>
					<p class="eyebrow">Status</p>
					<p class="mt-2 text-sm">{site.availability}</p>
				</div>
				<div>
					<p class="eyebrow">Email</p>
					<a
						href={`mailto:${site.email}`}
						class="mt-2 block text-sm underline decoration-paper/30 underline-offset-4 hover:decoration-paper"
					>
						{site.email}
					</a>
				</div>
				<div>
					<p class="eyebrow">Elsewhere</p>
					<div class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
						{#each site.socials as social (social.label)}
							<a
								href={social.href}
								target="_blank"
								rel="external noreferrer"
								class="underline decoration-paper/30 underline-offset-4 hover:decoration-paper"
							>
								{social.label}
							</a>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<div class="relative">
			<div
				class="pointer-events-none absolute -top-16 -right-4 -z-10 text-[clamp(8rem,22vw,18rem)] leading-none font-medium tracking-[-0.08em] text-paper/5 select-none"
				aria-hidden="true"
			>
				03
			</div>

			<div class="mb-6 flex items-end justify-between gap-4 border-b border-line pb-3">
				<p class="eyebrow">Business card / interactive</p>
				<p class="hidden font-mono text-[9px] tracking-[0.18em] text-muted uppercase sm:block">
					Hover to tilt · flip for contact
				</p>
			</div>

			<BusinessCard />
		</div>
	</section>

	<section
		class="mt-24 grid gap-8 border-t border-line pt-8 md:mt-32 md:grid-cols-[1fr_auto] md:items-end"
	>
		<p
			class="max-w-2xl text-[clamp(1.75rem,4.5vw,3.5rem)] leading-[0.95] font-medium tracking-[-0.04em] text-balance"
		>
			Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo sed lorem.
		</p>
		<a
			href={resolve('/projects')}
			class="group inline-flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] text-muted uppercase transition-colors hover:text-paper"
		>
			See the work
			<span class="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
				→
			</span>
		</a>
	</section>
</div>
