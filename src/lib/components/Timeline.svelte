<script>
	import { locale, pick } from '$lib/i18n.js';
	import { reveal } from '$lib/motion.js';

	let { title, type, items = [] } = $props();

	// One point per line
	const points = (d) => (pick(d.description, $locale) || '').split(/\r?\n/).filter((line) => line.trim());
</script>

<div class="timeline">
	<h3>{title}</h3>
	<ol>
		{#each items as d (d.id)}
			<li id="{type}-{d.id}" tabindex="-1" use:reveal>
				<span class="dates">{$locale === 'en' ? d.dates?.replace('presente', 'present') : d.dates}</span>
				<div>
					<h4>{pick(d.title, $locale)}</h4>
					{#if pick(d.carrer, $locale)}<p class="role">{pick(d.carrer, $locale)}</p>{/if}
					<p class="place">{pick(d.institution, $locale) || pick(d.company, $locale)}, {pick(d.location, $locale)}</p>
					{#if points(d).length > 1}
						<ul class="description">
							{#each points(d) as point}<li>{point}</li>{/each}
						</ul>
					{:else if points(d).length}
						<p class="description">{points(d)[0]}</p>
					{/if}
				</div>
			</li>
		{/each}
	</ol>
</div>
