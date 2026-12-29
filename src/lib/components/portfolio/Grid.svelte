<script>
	import Picture from './Picture.svelte';
	import { imagesOf } from '$lib/projects.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { projects, onChoose } = $props();

	// Cards are added in batches as the end of the list comes near
	const BATCH = 24;
	let limit = $state(BATCH);
	$effect(() => {
		void projects;
		limit = BATCH;
	});

	function more(node) {
		const io = new IntersectionObserver(([entry]) => entry.isIntersecting && (limit += BATCH), { rootMargin: '700px 0px' });
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
</script>

<ul class="project-grid">
	{#each projects.slice(0, limit) as p (p.id)}
		{@const images = imagesOf(p, $locale)}
		<li>
			<button type="button" class="card" data-card={p.id} onclick={(e) => onChoose(p, e.currentTarget.querySelector('.card-image'))}>
				<span class="card-image">
					{#if images[0]}<Picture image={images[0]} sizes="(max-width: 600px) 46vw, 360px" />{/if}
					{#if images.length > 1}<span class="card-count">{t('pf.images', $locale)(images.length)}</span>{/if}
				</span>
				<strong>{pick(p.title, $locale)}</strong>
				<span class="card-category">{pick(p.category, $locale)}</span>
			</button>
		</li>
	{/each}
</ul>
{#if limit < projects.length}
	{#key limit}<div use:more></div>{/key}
{/if}
