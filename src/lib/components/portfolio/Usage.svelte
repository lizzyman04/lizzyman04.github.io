<script>
	import { figuresOf } from '$lib/projects.js';
	import { locale, t } from '$lib/i18n.js';

	let { project } = $props();

	const clients = $derived(Object.entries(project.used_by ?? {}));
	const figures = $derived(figuresOf(project));
	const number = $derived(new Intl.NumberFormat($locale === 'pt' ? 'pt-PT' : 'en', { useGrouping: 'always' }));
</script>

<!-- Who uses a product, and the figures that can be checked -->
{#if clients.length}
	<p class="usage-clients">
		{t('use.by', $locale)}
		{#each clients as [name, url], i}{i ? ', ' : ''}<a href={url} target="_blank" rel="noopener" draggable="false">{name}</a>{/each}
	</p>
{/if}
{#each figures as { kind, total, url, source } (kind)}
	<p class="usage-figure">
		<strong>{number.format(total)}</strong>
		{t(`use.${kind}`, $locale)(total)}
		{#if url}<a href={url} target="_blank" rel="noopener" draggable="false">{source}</a>{/if}
	</p>
{/each}
