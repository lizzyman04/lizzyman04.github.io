import { dev } from '$app/environment';
import { env } from '$env/dynamic/public';

// Static SPA has no server, so PUBLIC_API_URL may be unset at runtime — fall
// back to the production API. That API rejects calls from localhost, so the dev
// server proxies /api to it (vite.config.js) and calls stay on the same origin.
export const API_URL = env.PUBLIC_API_URL || (dev ? '' : 'https://dash.lizzyman04.com');

/** Build an absolute API URL. */
export function apiUrl(path) {
	return `${API_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Public content for the site. Pass SvelteKit's `fetch` for SSR. */
export async function getContent(fetchFn = fetch) {
	// Without a timeout a hung API would leave the visitor on the spinner forever.
	const res = await fetchFn(apiUrl('/api/content'), { signal: AbortSignal.timeout(20000) });
	if (!res.ok) throw new Error(`API ${res.status} loading content`);
	return res.json();
}

/**
 * Subscribe to the newsletter (double opt-in). Public endpoint.
 * Returns true when accepted. Otherwise throws an Error whose message is the
 * i18n key to show, so the UI can follow the active language.
 */
export async function subscribe(email, { name = null, source = 'site' } = {}) {
	let res;
	try {
		res = await fetch(apiUrl('/api/subscribe'), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify({ email, name, source })
		});
	} catch {
		throw new Error('nl.errGeneric');
	}

	if (res.status === 429) throw new Error('nl.errRate');
	if (res.status === 422) throw new Error('nl.errEmail');
	if (!res.ok) throw new Error('nl.errGeneric');
	return true;
}
