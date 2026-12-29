import { browser } from '$app/environment';

export const reducedMotion = () => browser && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fades an element in the first time it scrolls into view. use:reveal={delayMs} */
export function reveal(node, delay = 0) {
	if (reducedMotion()) return;
	node.classList.add('reveal');
	node.style.setProperty('--delay', `${delay}ms`);
	const io = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			node.classList.add('seen');
			io.disconnect();
		},
		{ rootMargin: '0px 0px -8% 0px' }
	);
	io.observe(node);
	return { destroy: () => io.disconnect() };
}

/** Tracks the pointer as --x/--y (0 to 1) on the node, for glows and parallax. */
export function pointer(node) {
	if (reducedMotion() || !matchMedia('(hover: hover)').matches) return;
	let frame;
	const move = (e) => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			const r = node.getBoundingClientRect();
			node.style.setProperty('--x', ((e.clientX - r.left) / r.width).toFixed(3));
			node.style.setProperty('--y', ((e.clientY - r.top) / r.height).toFixed(3));
		});
	};
	node.addEventListener('pointermove', move);
	return {
		destroy() {
			cancelAnimationFrame(frame);
			node.removeEventListener('pointermove', move);
		}
	};
}

/**
 * Changes the page while one picture travels from its old place to its new one.
 * `before` is the picture now; `after` returns it once `change` has run.
 */
export async function morph(before, change, after) {
	if (!document.startViewTransition || reducedMotion()) return change();
	before?.style.setProperty('view-transition-name', 'shot');
	let target;
	const transition = document.startViewTransition(async () => {
		before?.style.removeProperty('view-transition-name');
		await change();
		target = after?.();
		target?.style.setProperty('view-transition-name', 'shot');
	});
	await transition.finished.catch(() => {});
	target?.style.removeProperty('view-transition-name');
}

/** Moves a scroller sideways: smoothly to a neighbour, at once to anything far away. */
export function scrollToChild(scroller, i, near = true) {
	const child = scroller?.children[i];
	if (!child) return;
	const left = child.offsetLeft - scroller.offsetLeft - (scroller.clientWidth - child.offsetWidth) / 2;
	scroller.scrollTo({ left, behavior: near && !reducedMotion() ? 'smooth' : 'instant' });
}

/** Scrolls to a record and marks it for a moment. */
export function spotlight(id) {
	const el = document.getElementById(id);
	if (!el) return;
	el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' });
	el.classList.add('seen', 'spotlit');
	el.focus({ preventScroll: true });
	setTimeout(() => el.classList.remove('spotlit'), 2600);
}
