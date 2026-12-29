<script>
	import SectionHeading from './SectionHeading.svelte';
	import { pointer, reveal } from '$lib/motion.js';
	import { locale, t, pick } from '$lib/i18n.js';

	let { visible = false, projects = [] } = $props();
</script>

<section class="me-section" id="portfolio" style:display={visible ? 'block' : 'none'}>
	<SectionHeading title={t('pf.title', $locale)} subtitle={t('pf.subtitle', $locale)} />
	<div class="section-inner">
		<div class="portfolio-container">
			{#each projects as p (p.id)}
				{@const notices = pick(p.notices, $locale) ?? []}
				<article class="project" id="project-{p.id}" tabindex="-1" use:reveal use:pointer>
					<div class="project-image"><img loading="lazy" src={p.image} alt="" /></div>
					<div class="project-text">
						<p class="project-category">{pick(p.category, $locale)}</p>
						<h2>{pick(p.title, $locale)}</h2>
						<p>{pick(p.description, $locale)}</p>
						<ul class="project-tech">
							{#each p.technologies ?? [] as tech}<li>{tech}</li>{/each}
						</ul>
						<div class="project-links">
							{#each Object.entries(pick(p.options, $locale) || {}) as [label, link]}
								<a href={link} target="_blank" rel="noopener">{label}</a>
							{/each}
							{#each notices as notice}<p class="project-notice">{notice}</p>{/each}
						</div>
					</div>
				</article>
			{/each}
		</div>
		<div class="portfolio-see-more">
			<a href="https://github.com/lizzyman04?tab=repositories" class="see-more-link" target="_blank" rel="noopener">{t('pf.seeMore', $locale)}</a>
		</div>
	</div>
</section>
