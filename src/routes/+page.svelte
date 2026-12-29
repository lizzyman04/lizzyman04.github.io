<script>
	import { tick } from 'svelte';
	import { pushState } from '$app/navigation';
	import { reducedMotion, spotlight } from '$lib/motion.js';
	import Loader from '$lib/components/Loader.svelte';
	import Nav from '$lib/components/Nav.svelte';
	import Hero from '$lib/components/Hero.svelte';
	import Resume from '$lib/components/Resume.svelte';
	import Portfolio from '$lib/components/Portfolio.svelte';
	import Introspection from '$lib/components/Introspection.svelte';
	import GetInTouch from '$lib/components/GetInTouch.svelte';
	import LangSwitch from '$lib/components/LangSwitch.svelte';
	import SimonGame from '$lib/components/SimonGame.svelte';

	let { data } = $props();
	const c = data.content;

	const sections = ['home', 'about-me', 'portfolio', 'introspection', 'hire-me'];
	const colors = ['#c70039', '#035aa6', '#04a777'];
	const fromUrl = () => sections.find((id) => id === location.hash.slice(1)) ?? 'home';

	// Each section has its own address (/#portfolio), so it can be shared and
	// the browser's Back button moves between sections.
	let active = $state(fromUrl());
	let target = active;
	let menuOpen = $state(false);
	let breaker = $state(null);
	let colorIndex = 0;
	let timers = [];

	function swap(id, then) {
		active = id;
		tick().then(() => {
			window.scrollTo({ top: 0, behavior: 'instant' });
			if (then) then();
			else document.querySelector(`#${id} .section-title`)?.focus({ preventScroll: true });
		});
	}

	function show(id, then) {
		menuOpen = false;
		if (id === target) {
			if (then) then();
			else window.scrollTo({ top: 0 });
			return;
		}
		target = id;
		timers.forEach(clearTimeout);
		if (reducedMotion()) return swap(id, then);
		breaker = { color: colors[colorIndex++ % colors.length] };
		timers = [setTimeout(() => swap(id, then), 480), setTimeout(() => (breaker = null), 1050)];
	}

	function select(id, then) {
		if (id !== target) pushState(id === 'home' ? location.pathname : `#${id}`, {});
		show(id, then);
	}

	/** Opens the record behind a skill, wherever it lives. */
	function showRecord(type, id) {
		select(type === 'project' ? 'portfolio' : 'about-me', () => spotlight(`${type}-${id}`));
	}
</script>

<svelte:window onpopstate={() => show(fromUrl())} />

<Loader />
<LangSwitch hidden={menuOpen} />

<Nav
	{menuOpen}
	onOpen={() => (menuOpen = true)}
	{active}
	onClose={() => (menuOpen = false)}
	onHome={() => select('home')}
	onSelect={select}
/>

<main>
	{#if breaker}
		{#key breaker}
			<div class="breaker" style:background-color={breaker.color}></div>
		{/key}
	{/if}

	<Hero visible={active === 'home'} hero={c.hero} />
	<Resume
		visible={active === 'about-me'}
		profile={c.profile ?? {}}
		abilities={c.abilities}
		education={c.education}
		experience={c.experience}
		skills={c.skills}
		projects={c.projects}
		onShow={showRecord}
	/>
	<Portfolio visible={active === 'portfolio'} projects={c.projects} />
	<Introspection visible={active === 'introspection'} introspections={c.introspections} />
	<GetInTouch visible={active === 'hire-me'} email={c.profile?.email} />
</main>

<SimonGame />
