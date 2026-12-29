<script>
	import { slide } from 'svelte/transition';
	import { locale, t, pick } from '$lib/i18n.js';
	import { findEvidence, splitName } from '$lib/evidence.js';
	import { reducedMotion, reveal } from '$lib/motion.js';

	let { skills = [], projects = [], experience = [], education = [], onShow, onSearch } = $props();

	const groups = $derived(
		skills.map((group) => ({
			...group,
			skills: group.skills.map((s) => ({
				id: s.id,
				...splitName(pick(s.name, $locale)),
				evidence: findEvidence(pick(s.name, 'pt'), { projects, experience, education })
			}))
		}))
	);

	const MAX_PROJECTS = 4;
	const projectCount = (evidence) => evidence.filter((e) => e.type === 'project').length;
	const brief = (evidence) => {
		let shown = 0;
		return evidence.filter((e) => e.type !== 'project' || ++shown <= MAX_PROJECTS);
	};

	let onlyProven = $state(false);
	let openId = $state(null);

	const shown = $derived(
		groups
			.map((g) => ({ ...g, skills: onlyProven ? g.skills.filter((s) => s.evidence.length) : g.skills }))
			.filter((g) => g.skills.length)
	);
</script>

<div class="skills-filter" role="group" aria-label={t('cv.skills', $locale)}>
	<button type="button" aria-pressed={!onlyProven} onclick={() => (onlyProven = false)}>{t('sk.all', $locale)}</button>
	<button type="button" aria-pressed={onlyProven} onclick={() => (onlyProven = true)}>{t('sk.proven', $locale)}</button>
</div>

<div class="skills">
	{#each shown as group (group.id)}
		{@const open = group.skills.find((s) => s.id === openId)}
		<div class="skill-group" use:reveal>
			<h3>{pick(group.name, $locale)}</h3>
			<div>
				<ul class="chips">
					{#each group.skills as s (s.id)}
						<li>
							{#if s.evidence.length}
								<button
									type="button"
									class="chip proven"
									aria-expanded={openId === s.id}
									onclick={() => (openId = openId === s.id ? null : s.id)}
								>
									{s.label}{#if s.note}<small>{s.note}</small>{/if}
								</button>
							{:else}
								<span class="chip">{s.label}{#if s.note}<small>{s.note}</small>{/if}</span>
							{/if}
						</li>
					{/each}
				</ul>
				{#if open}
					<div class="evidence" transition:slide={{ duration: reducedMotion() ? 0 : 250 }}>
						<p>{t('sk.where', $locale)(open.label)}</p>
						<ul>
							{#each brief(open.evidence) as { type, record } (type + record.id)}
								<li>
									<button type="button" onclick={() => onShow(type, record.id)}>
										<span>{t(`sk.${type}`, $locale)}</span>
										<strong>{pick(record.title, $locale)}</strong>
										<span class="arrow" aria-hidden="true">→</span>
									</button>
								</li>
							{/each}
							{#if projectCount(open.evidence) > MAX_PROJECTS}
								<li>
									<button type="button" onclick={() => onSearch(open.label)}>
										<strong>{t('sk.more', $locale)(projectCount(open.evidence))}</strong>
										<span class="arrow" aria-hidden="true">→</span>
									</button>
								</li>
							{/if}
						</ul>
					</div>
				{/if}
			</div>
		</div>
	{/each}
</div>
