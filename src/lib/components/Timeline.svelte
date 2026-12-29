<script>
	import { locale, pick } from '$lib/i18n.js';
	import { reveal } from '$lib/motion.js';

	let { title, type, items = [] } = $props();
</script>

<div class="timeline">
	<h3>{title}</h3>
	<ol>
		{#each items as d (d.id)}
			<li id="{type}-{d.id}" tabindex="-1" use:reveal>
				<span class="dates">{$locale === 'en' ? d.dates?.replace('presente', 'present') : d.dates}</span>
				<h4>{pick(d.title, $locale)}</h4>
				<p class="role">{pick(d.carrer, $locale)}</p>
				<p class="place">{pick(d.institution, $locale) || pick(d.company, $locale)}, {pick(d.location, $locale)}</p>
				<p class="description">{pick(d.description, $locale)}</p>
			</li>
		{/each}
	</ol>
</div>
