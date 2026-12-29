// Links a skill to the records that show it in use, so the site never has to
// claim a level. Everything here comes from the projects, experience and
// education already published; a skill with no match is simply listed.

const fold = (s) =>
	s
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.toLowerCase();

/** "Macua (Materno)" -> { label: 'Macua', note: 'Materno' } */
export function splitName(name) {
	const [, label, note] = name.match(/^(.*?)\s*(?:\((.+)\))?$/);
	return { label, note };
}

/** "Gestão, Marketing e SEO" -> ['gestao', 'marketing', 'seo'] */
const terms = (label) =>
	fold(label)
		.split(/\s*[,&]\s*|\s+e\s+/)
		.filter(Boolean);

const mentions = (text, term) =>
	term.length > 2 && new RegExp(`(^|[^\\p{L}\\p{N}])${RegExp.escape?.(term) ?? term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'u').test(text);

/** Records are matched on their Portuguese text, the language skills are named in. */
export function findEvidence(name, { projects = [], experience = [], education = [] }) {
	const wanted = terms(splitName(name).label);
	const inText = (record) => {
		const text = fold(record.description?.pt ?? '');
		return wanted.some((term) => mentions(text, term));
	};
	return [
		...projects
			.filter((p) => (p.technologies ?? []).some((tech) => wanted.includes(fold(tech))))
			.map((record) => ({ type: 'project', record })),
		...experience.filter(inText).map((record) => ({ type: 'experience', record })),
		...education.filter(inText).map((record) => ({ type: 'education', record }))
	];
}
