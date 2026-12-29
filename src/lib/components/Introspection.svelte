<script>
	import SectionHeading from './SectionHeading.svelte';
	import { reveal } from '$lib/motion.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { visible = false, introspections = [] } = $props();
</script>

<section class="me-section" id="introspection" style:display={visible ? 'block' : 'none'}>
	<SectionHeading title={t('in.title', $locale)} subtitle={t('in.subtitle', $locale)} />
	<div class="section-inner">
		<div class="introspection-container">
			{#each introspections as d, i}
				<article class="introspection" use:reveal={i * 90}>
					<div class="introspection-image">
						<img loading="lazy" src={d.image} alt="" />
						<span class="introspection-date">{d.date}</span>
					</div>
					<h2><a href={d.link} target="_blank" rel="noopener">{pick(d.title, $locale)}</a></h2>
					<p>{pick(d.description, $locale)}</p>
				</article>
			{/each}
		</div>
		<div class="introspection-see-more">
			<a href="https://tudocomlizzyman.com/categoria/eu-escritor/" class="see-more-link" target="_blank" rel="noopener">{t('in.seeMore', $locale)}</a>
		</div>
	</div>
</section>
