<script>
	import { locale, plain, t } from '$lib/i18n.js';

	let { menuOpen = false, active, onOpen, onClose, onSelect, onHome } = $props();

	const items = [
		{ id: 'about-me', key: 'nav.about' },
		{ id: 'portfolio', key: 'nav.portfolio' },
		{ id: 'introspection', key: 'nav.introspection' },
		{ id: 'hire-me', key: 'nav.contact' }
	];
</script>

<svelte:window onkeydown={(e) => menuOpen && e.key === 'Escape' && onClose()} />

<!-- Hamburger -->
<header class:shade={active !== 'home'}>
	<button type="button" class="bar" onclick={onOpen} aria-label={t('nav.open', $locale)} aria-expanded={menuOpen}>
		<span class="first-span"></span>
		<span class="second-span"></span>
		<span class="third-span"></span>
	</button>
</header>

<!-- Fullscreen overlay menu; inert while off-screen so Tab skips it -->
<div class="header" class:open={menuOpen} inert={!menuOpen}>
	<button type="button" class="logo" onclick={onHome} aria-label={t('nav.home', $locale)}>
		<img src="/img/favicon.ico" alt="" />
	</button>
	<button type="button" class="x-bar" onclick={onClose} aria-label={t('nav.close', $locale)}>
		<span class="x-first-span"></span>
		<span class="x-second-span"></span>
	</button>
	<div class="nav-me">
		{#each items as item, i}
			<button style:--i={i} style:--n={t(item.key, $locale).length} aria-current={active === item.id ? 'page' : undefined} data-text={plain(t(item.key, $locale))} onclick={() => onSelect(item.id)}>{t(item.key, $locale)}</button>
		{/each}
	</div>
</div>

<style>
	.bar,
	.logo,
	.x-bar {
		border: 0;
		background: none;
	}
	.header.open {
		transform: translateY(0);
	}
</style>
