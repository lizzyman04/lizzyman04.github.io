<script>
	import { tick } from 'svelte';
	import { replaceState } from '$app/navigation';
	import SectionHeading from './SectionHeading.svelte';
	import Grid from './portfolio/Grid.svelte';
	import InUse from './portfolio/InUse.svelte';
	import Icon from './portfolio/Icon.svelte';
	import Slides from './portfolio/Slides.svelte';
	import Viewer from './portfolio/Viewer.svelte';
	import { filterProjects, platformsOf, indexProjects, productsInUse } from '$lib/projects.js';
	import { morph, spotlight } from '$lib/motion.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { visible = false, projects = [], categories = [] } = $props();

	const all = $derived(indexProjects(projects, categories));
	const platforms = $derived(platformsOf(all));
	const inUse = $derived(productsInUse(all));

	let category = $state(null);
	let platform = $state('');
	let query = $state('');
	let view = $state('slides');
	let viewer = $state();

	const found = $derived(filterProjects(all, { category, platform, query }));
	// Counts follow the other filters, so a category never promises projects it will not show
	const tabs = $derived.by(() => {
		const rest = filterProjects(all, { category: null, platform, query });
		return [
			{ id: null, name: t('pf.all', $locale), count: rest.length },
			...categories
				.filter((c) => all.some((p) => p.category_id === c.id))
				.map((c) => ({ id: c.id, name: pick(c.name, $locale), count: rest.filter((p) => p.category_id === c.id).length }))
		];
	});

	// Each project has its own address (/#portfolio/agenda), so it can be shared
	const fromUrl = () => all.find((p) => p.slug === location.hash.split('/')[1]);
	let chosenId = $state(fromUrl()?.id);
	// A filter that hides the current project moves on to the first one it shows
	const currentId = $derived(found.some((p) => p.id === chosenId) ? chosenId : found[0]?.id);

	$effect(() => {
		const current = all.find((p) => p.id === currentId);
		if (!visible || !current) return;
		const hash = `#portfolio/${current.slug}`;
		const first = !location.hash.includes('/') && current.id === all[0].id;
		if (first || location.hash === hash) return;
		// Waits for the scroll to settle; browsers limit how often this may change
		const timer = setTimeout(() => replaceState(hash, {}), 350);
		return () => clearTimeout(timer);
	});

	function reset() {
		category = null;
		platform = '';
		query = '';
	}

	/** Shows one project, whatever was filtered before. */
	export async function show(id) {
		reset();
		view = 'slides';
		chosenId = id;
		await tick();
		await tick();
		spotlight(`project-${id}`);
	}

	/** Shows the projects that match a text. */
	export function search(text) {
		reset();
		query = text;
		view = 'grid';
	}

	function choose(project, from) {
		morph(
			from,
			async () => {
				chosenId = project.id;
				view = 'slides';
				await tick();
				await tick();
				document.querySelector('.catalog').scrollIntoView({ block: 'start', behavior: 'instant' });
			},
			() => document.querySelector(`#project-${project.id} .shot`)
		).then(() => document.getElementById(`project-${project.id}`)?.focus({ preventScroll: true }));
	}
</script>

<svelte:window onpopstate={() => fromUrl() && (chosenId = fromUrl().id)} />

<section class="me-section" id="portfolio" style:display={visible ? 'block' : 'none'}>
	<SectionHeading title={t('pf.title', $locale)} subtitle={t('pf.subtitle', $locale)} />
	<div class="section-inner">
		<div class="catalog">
			<div class="catalog-tools">
				<label class="catalog-search">
					<Icon name="search" />
					<input type="search" bind:value={query} placeholder={t('pf.search', $locale)} aria-label={t('pf.search', $locale)} />
				</label>
				{#if platforms.length > 1}
					<select bind:value={platform} aria-label={t('pf.platform', $locale)}>
						<option value="">{t('pf.anyPlatform', $locale)}</option>
						{#each platforms as name}<option>{name}</option>{/each}
					</select>
				{/if}
				<div class="catalog-views" role="group" aria-label={t('pf.view', $locale)}>
					<button type="button" aria-pressed={view === 'slides'} aria-label={t('pf.slides', $locale)} title={t('pf.slides', $locale)} onclick={() => (view = 'slides')}><Icon name="slides" /></button>
					<button type="button" aria-pressed={view === 'grid'} aria-label={t('pf.grid', $locale)} title={t('pf.grid', $locale)} onclick={() => (view = 'grid')}><Icon name="grid" /></button>
				</div>
			</div>

			{#if tabs.length > 2}
				<div class="catalog-tabs" role="group" aria-label={t('pf.categories', $locale)}>
					{#each tabs as tab (tab.id)}
						<button type="button" aria-pressed={category === tab.id} disabled={!tab.count && category !== tab.id} onclick={() => (category = tab.id)}>{tab.name} <small>{tab.count}</small></button>
					{/each}
				</div>
			{/if}

			<p class="sr-only" role="status">{t('pf.found', $locale)(found.length)}</p>

			{#if !found.length}
				<div class="catalog-empty">
					<p>{t('pf.none', $locale)}</p>
					<button type="button" onclick={reset}>{t('pf.clear', $locale)}</button>
				</div>
			{:else if view === 'grid'}
				<Grid projects={found} onChoose={choose} />
			{:else}
				<Slides projects={found} bind:currentId={() => currentId, (id) => (chosenId = id)} {visible} onOpen={(p, i, el) => viewer.open(p, i, el)} />
			{/if}
		</div>

		{#if inUse.length}<InUse projects={inUse} onShow={show} />{/if}

		<div class="portfolio-see-more">
			<a href="https://github.com/lizzyman04?tab=repositories" class="see-more-link" target="_blank" rel="noopener">{t('pf.seeMore', $locale)}</a>
		</div>
	</div>
</section>

<Viewer bind:this={viewer} />
