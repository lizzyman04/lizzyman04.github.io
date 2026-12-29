<script>
	import Usage from './Usage.svelte';
	import { reveal } from '$lib/motion.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { projects, onShow } = $props();
</script>

<section class="in-use" aria-labelledby="in-use-title">
	<div class="sub-section-heading">
		<h2 class="sub-section-title" id="in-use-title">{t('use.title', $locale)}</h2>
		<p class="sub-section-description">{t('use.subtitle', $locale)}</p>
	</div>
	<ul>
		{#each projects as p, i (p.id)}
			<li use:reveal={Math.min(i, 4) * 80}>
				<div>
					<h3><button type="button" onclick={() => onShow(p.id)}>{pick(p.title, $locale)}</button></h3>
					<p>{pick(p.category, $locale)}</p>
				</div>
				<div class="in-use-proof"><Usage project={p} /></div>
			</li>
		{/each}
	</ul>
</section>
