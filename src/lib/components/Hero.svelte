<script>
	import { particles } from '$lib/actions/particles.js';
	import { txtRotate } from '$lib/actions/txtRotate.js';
	import { pointer, reducedMotion } from '$lib/motion.js';
	import { locale, pick } from '$lib/i18n.js';

	let { visible = true, hero } = $props();

	const name = hero?.name ?? 'Arlindo Abdul';
	const period = hero?.period ?? 2600;
	const bg = hero?.bg_image;

	// prefix/roles are per-locale; resolve reactively to the active language.
	// API roles are plain ("Freelancer."); keep the original leading-space spacing.
	let prefix = $derived(pick(hero?.prefix, $locale) ?? 'Sou um');
	let roles = $derived(
		(
			pick(hero?.roles, $locale) ?? [
				'Engenheiro.',
				'Arquitecto.',
				'Desenvolvedor.',
				'Freelancer.',
				'Escritor.',
				'Tutor.'
			]
		).map(
			(r) => (r.startsWith(' ') ? r : ' ' + r)
		)
	);
</script>

<section class="hero" id="home" style:display={visible ? 'block' : 'none'} use:pointer>
	<!-- Only while on screen, so the animation costs nothing in other sections -->
	{#if visible && !reducedMotion()}
		<div class="particles" id="particles-js" use:particles></div>
	{/if}
	<div class="bg-img">
		{#if bg}
			<img src={bg} alt="" />
		{/if}
	</div>
	<div class="social-media-links">
		<a href="https://github.com/lizzyman04" class="github-link" aria-label="GitHub"><span class="css-icon github-icon"></span></a>
		<a href="https://www.linkedin.com/in/lizzyman04" class="linkedin-link" aria-label="LinkedIn" target="_blank"><span class="css-icon linkedin-icon"></span></a>
		<a href="https://tudocomlizzyman.com" class="blog-link" aria-label="Blog"><span class="css-icon blog-icon"></span></a>
		<a href="https://www.instagram.com/lizzyman04" class="instagram-link" aria-label="Instagram" target="_blank"><span class="css-icon instagram-icon"></span></a>
	</div>
	<div class="hi-container">
		<div class="hi">
			<h1 class="hi-pleasure"><span class="name">{name.split(' ')[0]}</span> {name.split(' ').slice(1).join(' ')}</h1>
			<div class="what-i-do">
				{prefix}
				{#key $locale}<span class="txt-rotate" use:txtRotate={{ words: roles, period }}></span>{/key}<span class="slash">|</span>
			</div>
		</div>
	</div>
	<div class="contact-links">
		<a href="mailto:admin@tudocomlizzyman.com" class="email-link" aria-label="Email"><span class="css-icon email-icon"></span></a>
		<a href="https://t.me/lizzyman04" class="telegram-link" aria-label="Telegram" target="_blank"><span class="css-icon telegram-icon"></span></a>
		<a href="https://wa.me/+258877603501" class="whatsapp-link" aria-label="WhatsApp" target="_blank"><span class="css-icon whatsapp-icon"></span></a>
		<a href="tel:+258877603501" class="tel-link" aria-label="Telefone / Phone" target="_blank"><span class="css-icon tel-icon"></span></a>
	</div>
</section>
