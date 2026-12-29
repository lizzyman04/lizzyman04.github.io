<script>
	import { tick } from 'svelte';
	import SectionHeading from './SectionHeading.svelte';
	import { reducedMotion, reveal } from '$lib/motion.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { visible = false, projects = [] } = $props();

	let track = $state();
	let position = $state(0); // slides scrolled, with decimals, so the tabs follow the finger
	let index = $derived(Math.min(projects.length - 1, Math.max(0, Math.round(position))));

	const shotsOf = (p) => {
		const gallery = pick(p.gallery, $locale) ?? [];
		return gallery.length ? gallery : p.image ? [p.image] : [];
	};

	function go(i) {
		const slide = track.children[Math.min(projects.length - 1, Math.max(0, i))];
		track.scrollTo({ left: slide.offsetLeft - track.children[0].offsetLeft, behavior: reducedMotion() ? 'auto' : 'smooth' });
	}

	function onscroll() {
		const step = track.children[1] ? track.children[1].offsetLeft - track.children[0].offsetLeft : track.clientWidth;
		if (step) position = track.scrollLeft / step;
	}

	// Keep the chosen tab in view on narrow screens, without moving the page
	let tabs = $state();
	$effect(() => {
		const tab = tabs?.children[index];
		if (visible && tab) tabs.scrollTo({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2, behavior: reducedMotion() ? 'auto' : 'smooth' });
	});

	function onkeydown(e) {
		const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
		if (!step || e.altKey || e.ctrlKey || e.metaKey) return;
		e.preventDefault();
		go(index + step);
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

	// Viewer: the picture grows out of the slide and returns to it
	let dialog = $state();
	let viewer = $state(null);
	let viewerShots = $derived(viewer ? shotsOf(viewer.project) : []);
	const thumb = () => document.querySelector(`#project-${viewer?.project.id} [data-shot="${viewer?.i}"]`);

	async function morph(before, change, after) {
		if (!document.startViewTransition || reducedMotion()) return change();
		before?.style.setProperty('view-transition-name', 'shot');
		let target;
		const transition = document.startViewTransition(async () => {
			before?.style.removeProperty('view-transition-name');
			await change();
			target = after?.();
			target?.style.setProperty('view-transition-name', 'shot');
		});
		await transition.finished.catch(() => {});
		target?.style.removeProperty('view-transition-name');
	}

	const open = (project, i, e) =>
		morph(e.currentTarget, async () => {
			viewer = { project, i };
			await tick();
			dialog.showModal();
		});

	function close() {
		const back = thumb();
		morph(null, () => dialog.close(), () => back);
	}

	function turn(step) {
		const count = viewerShots.length;
		viewer.i = (viewer.i + step + count) % count;
	}

	function viewerKeys(e) {
		e.stopPropagation();
		if (e.key === 'ArrowRight') turn(1);
		if (e.key === 'ArrowLeft') turn(-1);
	}
</script>

{#snippet arrow(back)}
	<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
		<path d={back ? 'M19 12H5m6-6-6 6 6 6' : 'M5 12h14m-6-6 6 6-6 6'} />
	</svg>
{/snippet}

<section class="me-section" id="portfolio" style:display={visible ? 'block' : 'none'}>
	<SectionHeading title={t('pf.title', $locale)} subtitle={t('pf.subtitle', $locale)} />
	<div class="section-inner">
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<div class="showcase" role="group" aria-roledescription="carousel" aria-label={t('pf.projects', $locale)} {onkeydown} use:reveal>
			<div class="showcase-bar">
				<div class="showcase-tabs" bind:this={tabs}>
					{#each projects as p, i (p.id)}
						<button type="button" aria-current={i === index} style:--on={Math.max(0, 1 - Math.abs(position - i))} onclick={() => go(i)}>{pick(p.title, $locale)}</button>
					{/each}
				</div>
				<div class="showcase-arrows">
					<button type="button" aria-label={t('pf.prev', $locale)} disabled={index === 0} onclick={() => go(index - 1)}>{@render arrow(true)}</button>
					<button type="button" aria-label={t('pf.next', $locale)} disabled={index === projects.length - 1} onclick={() => go(index + 1)}>{@render arrow(false)}</button>
				</div>
			</div>

			<div class="showcase-track" bind:this={track} {onscroll} use:draggable>
				{#each projects as p, n (p.id)}
					{@const shots = shotsOf(p)}
					<article class="project" class:current={n === index} id="project-{p.id}" tabindex="-1">
						<div class="project-stage" class:fan={shots.length > 1}>
							{#if shots[0]}<img class="project-glow" src={shots[0]} alt="" loading="lazy" draggable="false" />{/if}
							{#each shots.slice(0, 3) as src, i (src)}
								<button type="button" class="shot" data-shot={i} style:--i={i - (Math.min(3, shots.length) - 1) / 2} aria-label="{t('pf.zoom', $locale)}: {pick(p.title, $locale)}{shots.length > 1 ? `, ${i + 1}` : ''}" onclick={(e) => open(p, i, e)}>
									<img {src} alt="" loading="lazy" draggable="false" />
								</button>
							{/each}
						</div>
						<div class="project-text">
							<p class="project-category">{pick(p.category, $locale)}</p>
							<h2>{pick(p.title, $locale)}</h2>
							<p class="project-description">{pick(p.description, $locale)}</p>
							<ul class="project-tech">
								{#each p.technologies ?? [] as tech}<li>{tech}</li>{/each}
							</ul>
							<div class="project-links">
								{#each Object.entries(pick(p.options, $locale) || {}) as [label, link]}
									<a href={link} target="_blank" rel="noopener" draggable="false">{label}</a>
								{/each}
								{#each pick(p.notices, $locale) ?? [] as notice}<p class="project-notice">{notice}</p>{/each}
							</div>
						</div>
					</article>
				{/each}
			</div>
		</div>

		<div class="portfolio-see-more">
			<a href="https://github.com/lizzyman04?tab=repositories" class="see-more-link" target="_blank" rel="noopener">{t('pf.seeMore', $locale)}</a>
		</div>
	</div>
</section>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
<dialog
	class="viewer"
	bind:this={dialog}
	aria-label={viewer ? pick(viewer.project.title, $locale) : undefined}
	oncancel={(e) => { e.preventDefault(); close(); }}
	onclick={(e) => e.target === dialog && close()}
	onkeydown={viewerKeys}
>
	{#if viewer}
		<img src={viewerShots[viewer.i]} alt="{pick(viewer.project.title, $locale)}, {viewer.i + 1}" />
		<div class="viewer-bar">
			{#if viewerShots.length > 1}
				<button type="button" aria-label={t('pf.prevShot', $locale)} onclick={() => turn(-1)}>{@render arrow(true)}</button>
				<button type="button" aria-label={t('pf.nextShot', $locale)} onclick={() => turn(1)}>{@render arrow(false)}</button>
			{/if}
			<button type="button" class="viewer-close" onclick={close}>{t('sg.close', $locale)}</button>
		</div>
	{/if}
</dialog>
