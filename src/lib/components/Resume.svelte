<script>
	import SectionHeading from './SectionHeading.svelte';
	import Skills from './Skills.svelte';
	import Timeline from './Timeline.svelte';
	import { apiUrl } from '$lib/api.js';
	import { locale, t, pick } from '$lib/i18n.js';
	import { pointer, reveal } from '$lib/motion.js';

	let {
		visible = false,
		profile = {},
		abilities = [],
		education = [],
		experience = [],
		skills = [],
		projects = [],
		onShow,
		onSearch
	} = $props();

	const parts = [
		['cv-profile', 'cv.whoami'],
		['cv-abilities', 'cv.abilities'],
		['cv-participations', 'cv.participations'],
		['cv-skills', 'cv.skills']
	];
	let current = $state('cv-profile');

	// The current part is the last one whose start has passed the upper third.
	function scrollspy(node) {
		const els = parts.map(([id]) => node.querySelector(`#${id}`));
		const update = () => {
			const line = innerHeight * 0.35;
			current = (els.findLast((el) => el.getBoundingClientRect().top < line) ?? els[0]).id;
		};
		addEventListener('scroll', update, { passive: true });
		return { destroy: () => removeEventListener('scroll', update) };
	}
</script>

<section class="me-section" id="about-me" style:display={visible ? 'block' : 'none'}>
	<SectionHeading title={t('cv.title', $locale)} subtitle={t('cv.subtitle', $locale)} />
	<nav class="parts" aria-label={t('cv.title', $locale)}>
		{#each parts as [id, key]}
			<button type="button" aria-current={current === id} onclick={() => document.getElementById(id).scrollIntoView()}>{t(key, $locale)}</button>
		{/each}
	</nav>
	<div class="section-inner" use:scrollspy>
		<div class="introducing-container" id="cv-profile">
			<div class="introducing-img" use:reveal>
				{#if profile.photo}
					<img src={profile.photo} alt={profile.name} />
				{/if}
			</div>
			<div class="introducing-content" use:reveal={120}>
				<h2 class="content-subtitle">{t('cv.whoami', $locale)}</h2>
				<p class="content-title">{pick(profile.presentation, $locale)}</p>
				<div class="resume-d">
					<p>{pick(profile.resume, $locale)}</p>
				</div>
				<address class="content-info">
					<div class="row f-row">
						<div class="s-info"><span>{t('cv.name', $locale)}:</span>
							<p>{profile.name}</p>
						</div>
						<div class="s-info"><span>{t('cv.age', $locale)}:</span>
							<p>{#if profile.age != null}{profile.age} {t('cv.years', $locale)}{/if}</p>
						</div>
					</div>
					<div class="row l-row">
						<div class="s-info"><span>{t('cv.email', $locale)}:</span>
							<p><a href="mailto:{profile.email}">{profile.email}</a></p>
						</div>
						<div class="s-info"><span>{t('cv.birthplace', $locale)}:</span>
							<p>{pick(profile.place_of_birth, $locale)}</p>
						</div>
					</div>
				</address>
				<div class="link-content">
					<a href={apiUrl(`/api/cv/${$locale}`)} class="content-download">{t('cv.download', $locale)}</a>
					<ul class="content-follow">
						<li><a href="https://github.com/lizzyman04" class="github-link" aria-label="GitHub"><span class="css-icon github-icon"></span></a></li>
						<li><a href="https://www.linkedin.com/in/lizzyman04" class="linkedin-link" aria-label="LinkedIn" target="_blank"><span class="css-icon linkedin-icon"></span></a></li>
						<li><a href="https://tudocomlizzyman.com" class="blog-link" aria-label="Blog"><span class="css-icon blog-icon"></span></a></li>
						<li><a href="https://www.instagram.com/lizzyman04" class="instagram-link" aria-label="Instagram" target="_blank"><span class="css-icon instagram-icon"></span></a></li>
						<li><a href="https://wa.me/+258852603501" class="whatsapp-link" aria-label="WhatsApp" target="_blank"><span class="css-icon whatsapp-icon"></span></a></li>
					</ul>
				</div>
			</div>
		</div>

		<div class="abilities-container" id="cv-abilities">
			<div class="abilities-heading sub-section-heading">
				<h2 class="abilities-title sub-section-title">{t('cv.abilities', $locale)}</h2>
				<p class="abilities-description sub-section-description">{t('cv.abilitiesDesc', $locale)}</p>
			</div>
			<div class="abilities-content" id="abilities">
				{#each abilities as a, i}
					<div class="ability" use:reveal={(i % 3) * 90} use:pointer>
						<div class="ability-img"><img loading="lazy" src={a.image} alt="" /></div>
						<div class="ability-description">
							<h3>{pick(a.title, $locale)}</h3>
							<p>{pick(a.description, $locale)}</p>
						</div>
					</div>
				{/each}
			</div>
		</div>

		<div class="participations-container" id="cv-participations">
			<div class="participations-heading sub-section-heading">
				<h2 class="participations-title sub-section-title">{t('cv.participations', $locale)}</h2>
				<p class="participations-description sub-section-description">{t('cv.participationsDesc', $locale)}</p>
			</div>
			<div class="timelines">
				<Timeline title={t('cv.education', $locale)} type="education" items={education} />
				<Timeline title={t('cv.experience', $locale)} type="experience" items={experience} />
			</div>
		</div>

		<div class="skills-container" id="cv-skills">
			<div class="skills-heading sub-section-heading">
				<h2 class="skills-title sub-section-title">{t('cv.skills', $locale)}</h2>
				<p class="skills-description sub-section-description">{t('cv.skillsDesc', $locale)}</p>
			</div>
			<Skills {skills} {projects} {experience} {education} {onShow} {onSearch} />
		</div>
	</div>
</section>
