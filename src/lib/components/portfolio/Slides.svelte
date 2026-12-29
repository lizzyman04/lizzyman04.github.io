<script module>
	// Kept while the visitor moves between projects and views
	let detailsOpen = $state(true);
</script>

<script>
	import { onMount, tick } from 'svelte';
	import Details from './Details.svelte';
	import Icon from './Icon.svelte';
	import Picture from './Picture.svelte';
	import Stage from './Stage.svelte';
	import { imagesOf } from '$lib/projects.js';
	import { scrollToChild } from '$lib/motion.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { projects, currentId = $bindable(), visible, onOpen } = $props();

	// Only the slides around the current one are built, so the page weighs the
	// same with five projects or five hundred.
	const NEAR = 2;

	let track = $state();
	let strip = $state();
	const index = $derived(Math.max(0, projects.findIndex((p) => p.id === currentId)));

	function go(i) {
		i = Math.min(projects.length - 1, Math.max(0, i));
		const near = Math.abs(i - index) <= NEAR;
		if (!near) currentId = projects[i].id;
		scrollToChild(track, i, near);
	}

	// A new list, or the section coming back into view, keeps the current project in place
	$effect(() => {
		void projects;
		if (visible) tick().then(() => scrollToChild(track, index, false));
	});

	let shownIndex = -1;
	$effect(() => {
		void projects;
		if (!visible) return;
		scrollToChild(strip, index, Math.abs(index - shownIndex) <= NEAR);
		shownIndex = index;
	});

	let frame;
	function onscroll() {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			if (!track?.clientWidth) return;
			const step = track.children[1] ? track.children[1].offsetLeft - track.children[0].offsetLeft : track.clientWidth;
			const p = projects[Math.round(track.scrollLeft / step)];
			if (p) currentId = p.id;
		});
	}
	onMount(() => () => cancelAnimationFrame(frame));

	function onkeydown(e) {
		if (e.altKey || e.ctrlKey || e.metaKey) return;
		const to = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: projects.length - 1 }[e.key];
		if (to === undefined) return;
		e.preventDefault();
		go(to);
	}

	/** Lets a mouse drag the slides; touch and trackpads already scroll them. */
	function draggable(node) {
		let from = null;
		let dragged = false;
		const down = (e) => {
			dragged = false;
			if (e.pointerType === 'mouse' && e.button === 0) from = { x: e.clientX, left: node.scrollLeft, index };
		};
		const move = (e) => {
			if (!from) return;
			const dx = e.clientX - from.x;
			if (!dragged && Math.abs(dx) < 6) return;
			dragged = true;
			node.classList.add('dragging');
			node.scrollLeft = from.left - dx;
		};
		const up = (e) => {
			if (!from) return;
			const { x, index: start } = from;
			from = null;
			if (!dragged) return;
			const dx = e.clientX - x;
			go(Math.abs(dx) > 60 ? start - Math.sign(dx) : start);
			setTimeout(() => node.classList.remove('dragging'), 500);
		};
		// A drag that ends on a link or image must not open it
		const click = (e) => {
			if (!dragged) return;
			e.preventDefault();
			e.stopPropagation();
			dragged = false;
		};
		node.addEventListener('pointerdown', down);
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
		window.addEventListener('pointercancel', up);
		node.addEventListener('click', click, true);
		return {
			destroy() {
				window.removeEventListener('pointermove', move);
				window.removeEventListener('pointerup', up);
				window.removeEventListener('pointercancel', up);
			}
		};
	}
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="showcase" role="group" aria-roledescription="carousel" aria-label={t('pf.projects', $locale)} {onkeydown}>
	<div class="showcase-track" bind:this={track} {onscroll} use:draggable>
		{#each projects as p, n (p.id)}
			<article class="project" class:current={n === index} id="project-{p.id}" tabindex="-1" aria-label={pick(p.title, $locale)}>
				{#if Math.abs(n - index) <= NEAR}
					<Stage project={p} onOpen={(i, el) => onOpen(p, i, el)} />
					<div class="project-text">
						<p class="project-category">{pick(p.category, $locale)}</p>
						<h2>{pick(p.title, $locale)}</h2>
						<p class="project-description">{pick(p.description, $locale)}</p>
						<div class="project-links">
							{#each Object.entries(pick(p.options, $locale) || {}) as [label, link]}
								<a href={link} target="_blank" rel="noopener" draggable="false">{label}</a>
							{/each}
							{#each pick(p.notices, $locale) || [] as notice}<p class="project-notice"><Icon name="lock" />{notice}</p>{/each}
							<button type="button" class="details-toggle" aria-expanded={detailsOpen} aria-controls="project-details" onclick={() => (detailsOpen = !detailsOpen)}>
								{t('pd.title', $locale)}<Icon name="chevron" />
							</button>
						</div>
					</div>
				{/if}
			</article>
		{/each}
	</div>

	<Details project={projects[index]} open={detailsOpen} />

	{#if projects.length > 1}
		<div class="showcase-nav">
			<button type="button" class="round" aria-label={t('pf.prev', $locale)} aria-disabled={index === 0} onclick={() => go(index - 1)}><Icon name="prev" /></button>
			<div class="strip" bind:this={strip}>
				{#each projects as p, n (p.id)}
					{@const image = imagesOf(p, $locale)[0]}
					<button type="button" aria-current={n === index} aria-label={pick(p.title, $locale)} title={pick(p.title, $locale)} onclick={() => go(n)}>
						{#if image}<Picture {image} sizes="112px" />{:else}<span>{pick(p.title, $locale)}</span>{/if}
					</button>
				{/each}
			</div>
			<p class="showcase-count">{index + 1} / {projects.length}</p>
			<button type="button" class="round" aria-label={t('pf.next', $locale)} aria-disabled={index === projects.length - 1} onclick={() => go(index + 1)}><Icon name="next" /></button>
		</div>
	{/if}
</div>
