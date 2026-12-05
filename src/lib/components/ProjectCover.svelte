<script lang="ts">
	import type { CoverPattern } from '#lib/data/projects';

	interface Props {
		pattern: CoverPattern;
		title: string;
	}

	let { pattern, title }: Props = $props();
</script>

<svg
	viewBox="0 0 800 500"
	role="img"
	aria-label={`${title} — abstract cover artwork`}
	preserveAspectRatio="xMidYMid slice"
	class="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
>
	<rect width="800" height="500" fill="#050505" />

	{#if pattern === 'orbit'}
		<g fill="none" stroke="#f2f2ef">
			{#each [50, 95, 140, 185, 230] as radius, i (radius)}
				<circle
					cx={400 + i * 9}
					cy={250 - i * 6}
					r={radius}
					stroke-width={i === 0 ? 2 : 1}
					stroke-opacity={0.14 + i * 0.11}
				/>
			{/each}
			<line x1="70" y1="430" x2="730" y2="70" stroke-opacity="0.18" />
			<line x1="120" y1="70" x2="680" y2="430" stroke-opacity="0.08" />
			<circle cx="436" cy="226" r="9" fill="#f2f2ef" stroke="none" />
		</g>
	{:else if pattern === 'grid'}
		<g stroke="#f2f2ef">
			{#each [60, 140, 220, 300, 380, 460, 540, 620, 700, 780] as x (x)}
				<line x1={x} y1="0" x2={x} y2="500" stroke-opacity={x === 60 || x === 780 ? 0.2 : 0.1} />
			{/each}
			{#each [50, 110, 170, 230, 290, 350, 410, 470, 530, 590, 650, 710, 770] as y (y)}
				<line x1="0" y1={y} x2="800" y2={y} stroke-opacity={y === 50 || y === 770 ? 0.2 : 0.1} />
			{/each}
			<rect
				x="220"
				y="170"
				width="360"
				height="160"
				fill="#050505"
				stroke-opacity="0.75"
				stroke-width="1.5"
			/>
			<line x1="220" y1="170" x2="580" y2="330" stroke-opacity="0.35" />
			<circle cx="580" cy="170" r="6" fill="#f2f2ef" stroke="none" />
		</g>
	{:else if pattern === 'wave'}
		<g fill="none" stroke="#f2f2ef" stroke-linecap="round">
			{#each [0, 1, 2, 3, 4, 5, 6] as i (i)}
				<path
					d={`M -20 ${150 + i * 34} C 140 ${40 + i * 36}, 260 ${330 + i * 18}, 400 ${210 + i * 20} S 660 ${60 + i * 40}, 820 ${190 + i * 26}`}
					stroke-width={i === 3 ? 2 : 1}
					stroke-opacity={i === 3 ? 0.9 : 0.16 + i * 0.06}
				/>
			{/each}
			<circle cx="402" cy="210" r="7" fill="#f2f2ef" stroke="none" />
		</g>
	{:else if pattern === 'type'}
		<g>
			<text
				x="60"
				y="420"
				fill="none"
				stroke="#f2f2ef"
				stroke-width="1.5"
				stroke-opacity="0.85"
				font-family="'Space Grotesk Variable', sans-serif"
				font-size="430"
				font-weight="600"
				letter-spacing="-0.08em"
			>
				{title.charAt(0)}
			</text>
			<circle cx="660" cy="120" r="58" fill="#f2f2ef" />
			<line x1="60" y1="70" x2="300" y2="70" stroke="#f2f2ef" stroke-opacity="0.35" />
			<line x1="60" y1="82" x2="220" y2="82" stroke="#f2f2ef" stroke-opacity="0.18" />
		</g>
	{:else if pattern === 'stack'}
		<g>
			{#each [0, 1, 2, 3, 4] as i (i)}
				<rect
					x={190 + i * 34}
					y={110 + i * 26}
					width="420"
					height="230"
					fill="#050505"
					stroke="#f2f2ef"
					stroke-opacity={0.18 + i * 0.16}
					stroke-width={i === 4 ? 2 : 1}
				/>
			{/each}
			<line x1="70" y1="440" x2="740" y2="440" stroke="#f2f2ef" stroke-opacity="0.25" />
			<circle cx="120" cy="90" r="5" fill="#f2f2ef" />
		</g>
	{:else}
		<g fill="#f2f2ef">
			{#each [...Array(13).keys()] as row (row)}
				{#each [...Array(21).keys()] as col (col)}
					{@const distance = Math.hypot(row - 6, col - 10)}
					<circle
						cx={60 + col * 34}
						cy={60 + row * 32}
						r={Math.max(1, 6 - distance * 0.45)}
						fill-opacity={Math.max(0.08, 0.85 - distance * 0.08)}
					/>
				{/each}
			{/each}
		</g>
	{/if}
</svg>
