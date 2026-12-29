<script>
	import { slide } from 'svelte/transition';
	import { locale, t, pick } from '$lib/i18n.js';
	import { findEvidence, splitName } from '$lib/evidence.js';
	import { reducedMotion, reveal } from '$lib/motion.js';

	let { skills = [], projects = [], experience = [], education = [], onShow } = $props();

	const groups = $derived(
		skills.map((group) => ({
			...group,
			skills: group.skills.map((s) => ({
				id: s.id,
				...splitName(s.name),
				evidence: findEvidence(s.name, { projects, experience, education })
			}))
		}))
	);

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
							{#each open.evidence as { type, record } (type + record.id)}
								<li>
									<button type="button" onclick={() => onShow(type, record.id)}>
										<span>{t(`sk.${type}`, $locale)}</span>
										<strong>{pick(type === 'project' ? record.title : record.carrer, $locale)}</strong>
										<span class="arrow" aria-hidden="true">→</span>
									</button>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		</div>
	{/each}
</div>
