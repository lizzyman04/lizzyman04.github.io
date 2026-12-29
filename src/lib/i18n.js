import { writable } from 'svelte/store';
import { browser } from '$app/environment';

export const LOCALES = ['pt', 'en'];
export const DEFAULT_LOCALE = 'pt';

function initialLocale() {
	if (!browser) return DEFAULT_LOCALE;
	const stored = localStorage.getItem('locale');
	if (stored && LOCALES.includes(stored)) return stored;
	const nav = (navigator.language || '').slice(0, 2).toLowerCase();
	return LOCALES.includes(nav) ? nav : DEFAULT_LOCALE;
}

export const locale = writable(initialLocale());

if (browser) {
	locale.subscribe((value) => {
		localStorage.setItem('locale', value);
		// 1-year cookie so SSR / other sites in the family can read the choice.
		document.cookie = `locale=${value}; path=/; max-age=31536000; samesite=lax`;
		document.documentElement.lang = value;
	});
}

export function setLocale(value) {
	if (LOCALES.includes(value)) locale.set(value);
}

/**
 * Resolve a value that may be a per-locale map ({pt, en}) to the active locale,
 * falling back to pt then any available value. Blank translations count as missing. Plain strings/arrays pass through.
 */
export function pick(value, loc = DEFAULT_LOCALE) {
	if (value && typeof value === 'object' && !Array.isArray(value)) {
		const isLocaleMap = LOCALES.some((l) => l in value);
		if (isLocaleMap) {
			return (
				[value[loc], value[DEFAULT_LOCALE], ...Object.values(value)].find((v) => v && Object.keys(v).length) ?? ''
			);
		}
	}
	return value;
}

// --- Static UI strings -----------------------------------------------------

const messages = {
	pt: {
		'nav.about': 'CURRÍCULO',
		'nav.portfolio': 'PORTFÓLIO',
		'nav.contact': 'CONECTE-ME',

		'cv.title': 'CURRÍCULO',
		'cv.subtitle': 'Conheça-me melhor',
		'cv.whoami': 'Quem sou eu?',
		'cv.name': 'Nome',
		'cv.age': 'Idade',
		'cv.years': 'anos',
		'cv.email': 'Email',
		'cv.birthplace': 'Naturalidade',
		'cv.download': 'CURRICULUM VITAE',
		'cv.abilities': 'Habilidades',
		'cv.abilitiesDesc': 'Habilidades onde sou imbatível',
		'cv.participations': 'Participações',
		'cv.participationsDesc': 'Veja algumas das minhas experiências',
		'cv.education': 'Educação',
		'cv.experience': 'Experiência',
		'cv.skills': 'Competências',
		'cv.skillsDesc': 'Com o que trabalho. As marcadas a verde mostram onde as apliquei ou estudei.',
		'sk.all': 'Todas',
		'sk.proven': 'Com exemplos',
		'sk.where': (name) => `${name} no meu percurso`,
		'sk.project': 'Projecto',
		'sk.experience': 'Experiência',
		'sk.education': 'Formação',

		'pf.title': 'PORTFÓLIO',
		'pf.subtitle': 'Alguns dos meus trabalhos',
		'pf.projects': 'Projectos',
		'pf.prev': 'Projecto anterior',
		'pf.next': 'Projecto seguinte',
		'pf.zoom': 'Ampliar imagem',
		'pf.prevShot': 'Imagem anterior',
		'pf.nextShot': 'Imagem seguinte',
		'pf.zoomOut': 'Reduzir imagem',
		'pf.image': 'Imagem',
		'pf.images': (n) => `${n} imagens`,
		'pf.more': (n) => `Mais ${n} ${n === 1 ? 'imagem' : 'imagens'}`,
		'pf.all': 'Todos',
		'pf.search': 'Procurar projecto ou tecnologia',
		'pf.platform': 'Plataforma',
		'pf.anyPlatform': 'Todas as plataformas',
		'pf.view': 'Vista',
		'pf.slides': 'Um de cada vez',
		'pf.grid': 'Grelha',
		'pf.categories': 'Categorias',
		'pf.found': (n) => `${n} ${n === 1 ? 'projecto encontrado' : 'projectos encontrados'}`,
		'pf.none': 'Nenhum projecto corresponde à procura.',
		'pf.clear': 'Limpar filtros',
		'sk.more': (n) => `Ver os ${n} projectos`,
		'pd.title': 'Detalhes',
		'pd.show': 'Ver detalhes',
		'pd.hide': 'Ocultar detalhes',
		'pd.usedBy': 'Usado por',
		'pd.downloads': 'Downloads',
		'pd.users': 'Utilizadores por mês',
		'pd.visits': 'Visitas por mês',
		'pd.rating': 'Avaliação',
		'pd.ratings': (n, format) => `${format(n)} ${n === 1 ? 'avaliação' : 'avaliações'}`,
		'pd.platforms': 'Plataformas',
		'pd.tech': 'Tecnologias',
		'pf.seeMore': 'Clique-me para apreciar mais das minhas criações 🙃',


		'ct.title': 'CONECTE-ME',
		'ct.subtitle': 'Vamos conversar?',
		'ct.leaveMessage': 'Deixe-me um recado!',
		'ct.name': 'Nome',
		'ct.email': 'Correio electrónico',
		'ct.subject': 'Assunto',
		'ct.message': 'Mensagem',
		'ct.send': 'Entrar em contacto',
		'ct.wait': 'Aguarde...',
		'ct.sent': 'Recado deixado!',
		'ct.error': 'Um erro ocorreu!',
		'ct.okFeedback': 'Obrigado pela sua mensagem. Ela foi enviada.',
		'ct.errFeedback': 'Ocorreu um erro! Por favor, experimente outra forma de contacto.',
		'ct.howToFind': 'Como me encontrar?',
		'ct.howToFindDesc':
			'Estou comprometido em oferecer soluções criativas em todas as áreas em que atuo. Sinta-se à vontade para entrar em contacto comigo!',
		'ct.location': 'Localização',
		'ct.mobile': 'Celular',

		'nl.title': 'Newsletter',
		'nl.desc': 'Receba novidades, artigos e reflexões directamente no seu email.',
		'nl.placeholder': 'O seu correio electrónico',
		'nl.subscribe': 'Subscrever',
		'nl.wait': 'Aguarde...',
		'nl.subscribed': 'Subscrito!',
		'nl.retry': 'Tente novamente',
		'nl.success': 'Verifique o seu email para confirmar a subscrição.',
		'nl.errRate': 'Demasiados pedidos. Tente mais tarde.',
		'nl.errEmail': 'Verifique o endereço de email.',
		'nl.errGeneric': 'Não foi possível subscrever. Tente novamente.',

		'nav.open': 'Abrir menu',
		'nav.close': 'Fechar menu',
		'nav.home': 'Voltar ao início',

		'err.title': 'O conteúdo não carregou',
		'err.desc': 'O servidor que alimenta esta página não respondeu. Tente de novo ou encontre-me por aqui:',
		'err.retry': 'Tentar novamente',
		'err.notFound': 'Página não encontrada',
		'err.notFoundDesc': 'Este endereço não existe.',
		'err.home': 'Voltar ao início',

		'sg.fab': 'Jogar Simon',
		'sg.hint': 'Que tal um jogo rápido enquanto está por aqui? 🎮',
		'sg.title': 'Simon Says',
		'sg.start': 'Iniciar',
		'sg.playing': 'A jogar...',
		'sg.ready': 'Prepare-se!',
		'sg.press': 'Carregue em Iniciar para jogar!',
		'sg.level': (n) => `Nível ${n}`,
		'sg.over': 'Fim de jogo! Carregue em Iniciar para tentar de novo.',
		'sg.high': (n) => `Recorde: ${n}`,
		'sg.close': 'Fechar',

		'loader.again': (n) => `É sua ${n} vez aqui?`
	},
	en: {
		'nav.about': 'RÉSUMÉ',
		'nav.portfolio': 'PORTFOLIO',
		'nav.contact': 'CONNECT',

		'cv.title': 'RÉSUMÉ',
		'cv.subtitle': 'Get to know me',
		'cv.whoami': 'Who am I?',
		'cv.name': 'Name',
		'cv.age': 'Age',
		'cv.years': 'years old',
		'cv.email': 'Email',
		'cv.birthplace': 'Birthplace',
		'cv.download': 'CURRICULUM VITAE',
		'cv.abilities': 'Abilities',
		'cv.abilitiesDesc': 'Skills where I am unbeatable',
		'cv.participations': 'Participations',
		'cv.participationsDesc': 'Check out some of my experiences',
		'cv.education': 'Education',
		'cv.experience': 'Experience',
		'cv.skills': 'Skills',
		'cv.skillsDesc': 'What I work with. The ones marked in green show where I applied or studied them.',
		'sk.all': 'All',
		'sk.proven': 'With examples',
		'sk.where': (name) => `${name} in my track record`,
		'sk.project': 'Project',
		'sk.experience': 'Experience',
		'sk.education': 'Education',

		'pf.title': 'PORTFOLIO',
		'pf.subtitle': 'Some of my works',
		'pf.projects': 'Projects',
		'pf.prev': 'Previous project',
		'pf.next': 'Next project',
		'pf.zoom': 'Enlarge image',
		'pf.prevShot': 'Previous image',
		'pf.nextShot': 'Next image',
		'pf.zoomOut': 'Shrink image',
		'pf.image': 'Image',
		'pf.images': (n) => `${n} images`,
		'pf.more': (n) => `${n} more ${n === 1 ? 'image' : 'images'}`,
		'pf.all': 'All',
		'pf.search': 'Search projects or technologies',
		'pf.platform': 'Platform',
		'pf.anyPlatform': 'All platforms',
		'pf.view': 'View',
		'pf.slides': 'One at a time',
		'pf.grid': 'Grid',
		'pf.categories': 'Categories',
		'pf.found': (n) => `${n} ${n === 1 ? 'project' : 'projects'} found`,
		'pf.none': 'No project matches your search.',
		'pf.clear': 'Clear filters',
		'sk.more': (n) => `See all ${n} projects`,
		'pd.title': 'Details',
		'pd.show': 'Show details',
		'pd.hide': 'Hide details',
		'pd.usedBy': 'Used by',
		'pd.downloads': 'Downloads',
		'pd.users': 'Monthly users',
		'pd.visits': 'Monthly visits',
		'pd.rating': 'Rating',
		'pd.ratings': (n, format) => `${format(n)} ${n === 1 ? 'review' : 'reviews'}`,
		'pd.platforms': 'Platforms',
		'pd.tech': 'Technologies',
		'pf.seeMore': 'Click me to enjoy more of my creations 🙃',


		'ct.title': 'CONNECT',
		'ct.subtitle': "Let's talk?",
		'ct.leaveMessage': 'Leave me a message!',
		'ct.name': 'Name',
		'ct.email': 'Email',
		'ct.subject': 'Subject',
		'ct.message': 'Message',
		'ct.send': 'Get in Touch',
		'ct.wait': 'Please wait...',
		'ct.sent': 'Message sent!',
		'ct.error': 'An error occurred!',
		'ct.okFeedback': 'Thank you for your message. It has been sent.',
		'ct.errFeedback': 'Something went wrong! Please try another way to reach me.',
		'ct.howToFind': 'How to reach me?',
		'ct.howToFindDesc':
			'I am committed to delivering creative solutions in every area I work in. Feel free to get in touch with me!',
		'ct.location': 'Location',
		'ct.mobile': 'Mobile',

		'nl.title': 'Newsletter',
		'nl.desc': 'Get news, articles and reflections straight to your inbox.',
		'nl.placeholder': 'Your email',
		'nl.subscribe': 'Subscribe',
		'nl.wait': 'Please wait...',
		'nl.subscribed': 'Subscribed!',
		'nl.retry': 'Try again',
		'nl.success': 'Check your email to confirm your subscription.',
		'nl.errRate': 'Too many requests. Try again later.',
		'nl.errEmail': 'Please check the email address.',
		'nl.errGeneric': 'Could not subscribe. Please try again.',

		'nav.open': 'Open menu',
		'nav.close': 'Close menu',
		'nav.home': 'Back to start',

		'err.title': 'The content did not load',
		'err.desc': 'The server behind this page did not respond. Try again, or find me here:',
		'err.retry': 'Try again',
		'err.notFound': 'Page not found',
		'err.notFoundDesc': 'This address does not exist.',
		'err.home': 'Back to start',

		'sg.fab': 'Play Simon',
		'sg.hint': 'Fancy a quick game while you are here? 🎮',
		'sg.title': 'Simon Says',
		'sg.start': 'Start',
		'sg.playing': 'Playing...',
		'sg.ready': 'Get ready!',
		'sg.press': 'Press Start to play!',
		'sg.level': (n) => `Level ${n}`,
		'sg.over': 'Game over! Press Start to try again.',
		'sg.high': (n) => `High Score: ${n}`,
		'sg.close': 'Close',

		'loader.again': (n) => `Is this your ${n} time here?`
	}
};

/** Without accents, which the decorative Monoton font does not have. */
export const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '');

/** Translate a static UI key for the given locale. */
export function t(key, loc = DEFAULT_LOCALE) {
	const table = messages[loc] ?? messages[DEFAULT_LOCALE];
	return table[key] ?? messages[DEFAULT_LOCALE][key] ?? key;
}
