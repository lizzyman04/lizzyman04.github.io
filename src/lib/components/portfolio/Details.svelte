<script module>
	// Kept while the visitor moves between projects and views
	let open = $state(true);
</script>

<script>
	import Icon from './Icon.svelte';
	import { sourceOf } from '$lib/projects.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { project } = $props();

	let height = $state(0);
	const clients = $derived(Object.entries(project.used_by ?? {}));
	const format = $derived(new Intl.NumberFormat($locale === 'pt' ? 'pt-PT' : 'en', { useGrouping: 'always' }).format);
	// Only what is known: a figure the API does not send is not mentioned
	const figures = $derived(
		[
			{ key: 'downloads', value: project.downloads && format(project.downloads.total), url: project.downloads?.url },
			{ key: 'users', value: project.users && format(project.users) },
			{ key: 'visits', value: project.visits && format(project.visits) },
			{
				key: 'rating',
				value: project.rating && format(project.rating.value),
				unit: '/ 5',
				note: project.rating?.count && t('pd.ratings', $locale)(project.rating.count, format),
				url: project.rating?.url
			}
		].filter((f) => f.value)
	);
</script>

{#snippet link(url, name)}<a href={url} target="_blank" rel="noopener">{name}</a>{/snippet}

<!-- Everything known about the project on screen, one project at a time -->
<section class="details" class:open aria-label="{t('pd.title', $locale)}: {pick(project.title, $locale)}">
	<button type="button" class="details-toggle" aria-expanded={open} aria-controls="project-details" onclick={() => (open = !open)}>
		{t(open ? 'pd.hide' : 'pd.show', $locale)}<Icon name="chevron" />
	</button>
	<div class="details-fold" id="project-details" style:height="{open ? height : 0}px" inert={!open}>
		<div bind:clientHeight={height}>
			{#key project.id}
				<dl>
					{#if clients.length}
						<div>
							<dt>{t('pd.usedBy', $locale)}</dt>
							<dd class="big">{#each clients as [name, url], i}{i ? ', ' : ''}{@render link(url, name)}{/each}</dd>
						</div>
					{/if}
					{#each figures as f (f.key)}
						<div>
							<dt>{t(`pd.${f.key}`, $locale)}</dt>
							<dd>
								<strong>{f.value}</strong>{#if f.unit}&nbsp;{f.unit}{/if}
								{#if f.note}<span>{f.note}</span>{/if}
								{#if f.url}{@render link(f.url, sourceOf(f.url))}{/if}
							</dd>
						</div>
					{/each}
					{#if project.platforms?.length}
						<div>
							<dt>{t('pd.platforms', $locale)}</dt>
							<dd class="plain">{project.platforms.join(', ')}</dd>
						</div>
					{/if}
					{#if project.technologies?.length}
						<div>
							<dt>{t('pd.tech', $locale)}</dt>
							<dd><ul class="project-tech">{#each project.technologies as tech}<li>{tech}</li>{/each}</ul></dd>
						</div>
					{/if}
				</dl>
			{/key}
		</div>
	</div>
</section>
