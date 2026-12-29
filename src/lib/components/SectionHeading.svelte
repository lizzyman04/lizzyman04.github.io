<script>
	import { plain } from '$lib/i18n.js';

	let { title, subtitle } = $props();
</script>

<div class="section-heading" data-text={plain(title)} style:--n={title.length}>
	<h1 class="section-title" tabindex="-1">{title}</h1>
	<p class="section-description">{subtitle}</p>
	<div class="animated-bar"></div>
</div>
