<script>
	import Picture from './Picture.svelte';
	import { imagesOf } from '$lib/projects.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { project, onOpen } = $props();

	const images = $derived(imagesOf(project, $locale));
	const title = $derived(pick(project.title, $locale));
	let shown = $state(0);
	const main = $derived(Math.min(shown, images.length - 1));

	// The API sends each size; without it, the first picture tells once loaded
	let measured = $state(false);
	const portrait = $derived(images[0]?.width ? images[0].height > images[0].width : measured);
	const fan = $derived(portrait && images.length > 1);
	const VISIBLE = 5;
	let failed = $state([]);
</script>

<div class="project-stage" class:portrait class:fan>
	{#if images.length && !failed.includes(images[main].src)}
		<img class="project-glow" src={images[main].thumb} alt="" loading="lazy" draggable="false" />
	{:else}
		<p class="stage-empty" aria-hidden="true">{title}</p>
	{/if}

	{#each fan ? images.slice(0, 3) : images.slice(main, main + 1) as image, i (image.src)}
		{@const at = fan ? i : main}
		<button type="button" class="shot" data-shot={at} style:--i={fan ? i - (Math.min(3, images.length) - 1) / 2 : 0} aria-label="{t('pf.zoom', $locale)}: {title}, {at + 1}/{images.length}" onclick={(e) => onOpen(at, e.currentTarget)}>
			<Picture {image} sizes={portrait ? '320px' : '(max-width: 860px) 90vw, 620px'} onsize={(w, h) => at === 0 && (measured = h > w)} onfail={() => failed.push(image.src)} />
		</button>
	{/each}

	{#if fan && images.length > 3}
		<button type="button" class="stage-more" onclick={() => onOpen(3)}>{t('pf.more', $locale)(images.length - 3)}</button>
	{:else if !fan && images.length > 1}
		<div class="stage-thumbs">
			{#each images.slice(0, VISIBLE) as image, i (image.src)}
				<button type="button" aria-pressed={i === main} aria-label="{t('pf.image', $locale)} {i + 1}" onclick={() => (shown = i)}><Picture {image} sizes="72px" /></button>
			{/each}
			{#if images.length > VISIBLE}
				<button type="button" class="rest" aria-label={t('pf.more', $locale)(images.length - VISIBLE)} onclick={() => onOpen(VISIBLE)}>+{images.length - VISIBLE}</button>
			{/if}
		</div>
	{/if}
</div>
