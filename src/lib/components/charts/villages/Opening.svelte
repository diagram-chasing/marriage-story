<script lang="ts">
	import HouseLabel from './HouseLabel.svelte';
	import { families, getVillage } from '$data/village';
	import { houses } from '$data/households';

	const { displayName } = getVillage();
</script>

<!-- The resting pose needs only text and CSS. The measured scene takes over after hydration. -->
<section class="opening" aria-label={houses.home[0]()}>
	{#each families as family, i (i)}
		<div class="house" aria-hidden="true">
			<HouseLabel index={i} beat="home" captions={[{ key: 'home', opacity: 1 }]} />
			{#each family as row, j (j)}
				<div class="row">
					{#each row as name (name)}
						<span class:roll-name={name === 'Meena'}>{displayName(name)}</span>
					{/each}
				</div>
			{/each}
		</div>
	{/each}
	<span class="sr-only">{houses.home[1]()}</span>
</section>

<style>
	.opening {
		/* Match centers(0), base and row spacing in layout.ts before JS is available. */
		--base: min(32px, 4.4cqw);
		position: absolute;
		inset: 0;
		overflow: clip;
		font-size: var(--base);
	}
	.house {
		position: absolute;
		left: 25%;
		top: calc(50% - 0.55em);
		width: 45%;
		translate: -50% 0;
	}
	.house + .house {
		left: 75%;
	}
	.row {
		position: absolute;
		width: 100%;
		translate: 0 -50%;
		display: flex;
		justify-content: center;
		gap: 0.72em;
		top: -0.75em;
		font: 500 1em/1.2 var(--serif);
		letter-spacing: -0.02em;
	}
	.row:last-child {
		top: 0.75em;
	}
	.roll-name {
		background: var(--mark);
		cursor: pointer;
	}
	@container (width <= 715px) {
		.opening {
			--base: clamp(16px, 5.2cqw, 28px);
		}
	}
	@container (height < 230px) and (aspect-ratio > 1) {
		.opening {
			--base: min(5cqw, 12cqh, 22px);
		}
	}
	@container (width < 540px) and (height >= 260px) {
		.opening {
			--base: min(5.5cqw, 6.7cqh, 22px);
		}
		.house {
			left: 33.5%;
			top: calc(26.5% + 0.45em);
			width: 67%;
		}
		.house + .house {
			left: 66.5%;
			top: calc(73.5% + 0.45em);
		}
	}
</style>
