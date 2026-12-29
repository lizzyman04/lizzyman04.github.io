<script>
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

	let active = $state('home');
	let menuOpen = $state(false);
	let breakerOn = $state(false);
	let breakerKey = $state(0);
	let breakerColor = $state('#c70039');

	const colors = ['#c70039', '#035aa6', '#04a777'];
	let colorIndex = 0;

	function selectSection(id) {
		menuOpen = false;
		breakerColor = colors[colorIndex];
		colorIndex = (colorIndex + 1) % colors.length;
		breakerKey++;
		breakerOn = true;
		setTimeout(() => (active = id), 700);
		setTimeout(() => (breakerOn = false), 2000);
		window.scrollTo({ top: 0 });
	}

	function closeMenu() {
		menuOpen = false;
	}

	function goHome() {
		if (active === 'home') {
			menuOpen = false;
			window.scrollTo({ top: 0 });
			return;
		}
		selectSection('home');
	}
</script>

<Loader />
<LangSwitch hidden={menuOpen} />

<Nav
	{menuOpen}
	onOpen={() => (menuOpen = true)}
	onClose={closeMenu}
	onHome={goHome}
	onSelect={selectSection}
/>

<main>
	{#if breakerOn}
		{#key breakerKey}
			<div class="breaker" style:display="block" style:background-color={breakerColor}></div>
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
	/>
	<Portfolio visible={active === 'portfolio'} projects={c.projects} />
	<Introspection visible={active === 'introspection'} introspections={c.introspections} />
	<GetInTouch visible={active === 'hire-me'} email={c.profile?.email} />
</main>

<SimonGame />
