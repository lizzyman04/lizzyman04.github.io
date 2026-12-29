<script>
	let { name } = $props();
	const paths = {
		prev: 'M19 12H5m6-6-6 6 6 6',
		next: 'M5 12h14m-6-6 6 6-6 6',
		slides: 'M3 6h18v12H3z',
		grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
		lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
		chevron: 'm6 9 6 6 6-6',
		search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 4.5 4.5'
	};
</script>

<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
	<path d={paths[name]} />
</svg>
