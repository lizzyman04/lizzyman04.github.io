<script>
	// Reserves its space, loads when near the screen and fades in; says so quietly if it cannot load.
	let { image, sizes, alt = '', full = false, onsize, onfail } = $props();
	let phase = $state('loading');
	const srcset = $derived(!full && image.thumb !== image.src ? `${image.thumb} 640w, ${image.src} 1600w` : undefined);
	const ready = (img) => {
		if (img.complete && img.naturalWidth) done(img);
	};
	function done(img) {
		phase = 'ready';
		onsize?.(img.naturalWidth, img.naturalHeight);
	}
</script>

<img
	class="picture {phase}"
	src={full ? image.src : image.thumb}
	{srcset}
	{sizes}
	{alt}
	width={image.width}
	height={image.height}
	loading="lazy"
	decoding="async"
	draggable="false"
	use:ready
	onload={(e) => done(e.currentTarget)}
	onerror={() => {
		phase = 'failed';
		onfail?.();
	}}
/>
