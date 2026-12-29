<script>
	import LangSwitch from '$lib/components/LangSwitch.svelte';
	import { page } from '$app/stores';
	import { locale, t } from '$lib/i18n.js';

	let notFound = $derived($page.status === 404);
</script>

<LangSwitch />

<main class="error-page">
	<h1>{t(notFound ? 'err.notFound' : 'err.title', $locale)}</h1>
	<p>{t(notFound ? 'err.notFoundDesc' : 'err.desc', $locale)}</p>
	{#if notFound}
		<a class="error-action" href="/">{t('err.home', $locale)}</a>
	{:else}
		<button class="error-action" onclick={() => location.reload()}>{t('err.retry', $locale)}</button>
	{/if}
	<nav aria-label={t('nav.contact', $locale)}>
		<a href="https://github.com/lizzyman04">GitHub</a>
		<a href="https://tudocomlizzyman.com">Blog</a>
		<a href="mailto:admin@tudocomlizzyman.com">Email</a>
	</nav>
</main>

<style>
	.error-page {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1.25rem;
		padding: 2rem;
		text-align: center;
		font-family: 'Poppins', sans-serif;
		color: var(--whitesmoke-color);
	}
	.error-page p {
		max-width: 48ch;
		color: #9f9f9f;
	}
	.error-action {
		padding: 12px 34px;
		border: 0;
		border-radius: 30px;
		background: #009e66;
		color: #fff;
		font: inherit;
		font-weight: 500;
		text-decoration: none;
	}
	.error-page nav {
		display: flex;
		gap: 1.5rem;
	}
	.error-page nav a {
		color: var(--section-alt-color);
	}
</style>
