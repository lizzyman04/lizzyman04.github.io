<script>
	import { tick } from 'svelte';
	import Icon from './Icon.svelte';
	import Picture from './Picture.svelte';
	import { imagesOf } from '$lib/projects.js';
	import { morph, scrollToChild } from '$lib/motion.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let dialog = $state();
	let track = $state();
	let thumbs = $state();
	let project = $state(null);
	let index = $state(0);
	let zoomed = $state(false);
	const images = $derived(project ? imagesOf(project, $locale) : []);
	const title = $derived(project ? pick(project.title, $locale) : '');

	const frame = (i) => track?.children[i]?.querySelector('img');

	/** The picture grows out of the slide it was opened from. */
	export function open(chosen, i, from) {
		morph(
			from,
			async () => {
				project = chosen;
				index = i;
				zoomed = false;
				await tick();
				dialog.showModal();
				scrollToChild(track, i, false);
			},
			() => frame(i)
		);
	}

	function close() {
		const back = document.querySelector(`#project-${project.id} [data-shot="${index}"]`);
		morph(frame(index), () => dialog.close(), () => back);
	}

	function go(i) {
		if (i < 0 || i >= images.length) return;
		zoomed = false;
		scrollToChild(track, i, Math.abs(i - index) === 1);
	}

	function onscroll() {
		const i = Math.round(track.scrollLeft / track.clientWidth);
		if (i !== index) zoomed = false;
		index = i;
	}

	$effect(() => scrollToChild(thumbs, index));

	function onkeydown(e) {
		const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: images.length - 1 }[e.key];
		if (to === undefined) return;
		e.preventDefault();
		go(to);
	}
</script>

<svelte:window onresize={() => dialog?.open && scrollToChild(track, index, false)} />

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog
	class="viewer"
	bind:this={dialog}
	aria-label={title}
	oncancel={(e) => {
		e.preventDefault();
		close();
	}}
	onclose={() => (project = null)}
	{onkeydown}
>
	{#if project}
		<div class="viewer-top">
			<p><strong>{title}</strong> {index + 1} / {images.length}</p>
			<button type="button" class="viewer-close" onclick={close}>{t('sg.close', $locale)}</button>
		</div>
		<div class="viewer-track" bind:this={track} {onscroll}>
			{#each images as image, i (image.src)}
				<div class="viewer-frame" class:zoomed={zoomed && i === index}>
					<button type="button" tabindex={i === index ? 0 : -1} aria-label={t(zoomed ? 'pf.zoomOut' : 'pf.zoom', $locale)} onclick={() => (zoomed = !zoomed)}>
						<Picture {image} full alt="{title}, {i + 1}" />
					</button>
				</div>
			{/each}
		</div>
		{#if images.length > 1}
			<div class="viewer-bar">
				<button type="button" class="round" aria-label={t('pf.prevShot', $locale)} aria-disabled={index === 0} onclick={() => go(index - 1)}><Icon name="prev" /></button>
				<div class="strip" bind:this={thumbs}>
					{#each images as image, i (image.src)}
						<button type="button" aria-current={i === index} aria-label="{t('pf.image', $locale)} {i + 1}" onclick={() => go(i)}><Picture {image} sizes="112px" /></button>
					{/each}
				</div>
				<button type="button" class="round" aria-label={t('pf.nextShot', $locale)} aria-disabled={index === images.length - 1} onclick={() => go(index + 1)}><Icon name="next" /></button>
			</div>
		{/if}
	{/if}
</dialog>
