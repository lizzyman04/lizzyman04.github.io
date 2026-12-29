import { pick } from './i18n.js';

export const fold = (s) =>
	s
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase();

const bothLanguages = (value) => (typeof value === 'string' ? [value] : Object.values(value ?? {}));

/** Adds an address and a search text to each project, worked out once for the whole list. */
export function indexProjects(projects, categories) {
	const taken = new Set();
	return projects.map((p) => {
		let slug = fold(pick(p.title, 'pt') || 'projecto').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
		if (!slug || taken.has(slug)) slug = `${slug || 'projecto'}-${p.id}`;
		taken.add(slug);
		const category = categories.find((c) => c.id === p.category_id);
		const text = [p.title, p.category, p.description, category?.name].flatMap(bothLanguages);
		return { ...p, slug, search: fold([...text, ...(p.technologies ?? []), ...(p.platforms ?? [])].join(' ')) };
	});
}

const PLATFORMS = ['Android', 'iOS', 'Web', 'Terminal', 'Linux', 'Windows'];

/** The platforms in use, in a fixed order; any other name goes last. */
export function platformsOf(projects) {
	const used = new Set(projects.flatMap((p) => p.platforms ?? []));
	return [...PLATFORMS.filter((name) => used.delete(name)), ...[...used].sort()];
}

export function filterProjects(projects, { category, platform, query }) {
	const words = fold(query).split(/\s+/).filter(Boolean);
	return projects.filter(
		(p) =>
			(category === null || p.category_id === category) &&
			(!platform || p.platforms?.includes(platform)) &&
			words.every((word) => p.search.includes(word))
	);
}

/** [{ src, thumb, width, height }] in the visitor's language. */
export function imagesOf(project, locale) {
	const images = pick(project.images, locale) || [];
	if (images.length) return images;
	return project.image ? [{ src: project.image, thumb: project.image }] : [];
}

const SOURCES = {
	'packagist.org': 'Packagist',
	'www.npmjs.com': 'npm',
	'github.com': 'GitHub',
	'play.google.com': 'Google Play',
	'apps.apple.com': 'App Store',
	'chromewebstore.google.com': 'Chrome Web Store'
};

/** The name of the place a figure can be checked at. */
export function sourceOf(url) {
	const host = url?.split('/')[2];
	return SOURCES[host] ?? host;
}
