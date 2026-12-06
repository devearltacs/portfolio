export const router = $state({
	path: typeof window === 'undefined' ? '/' : window.location.pathname
});

export function navigate(to: string, options: { replace?: boolean } = {}): void {
	if (typeof window === 'undefined') return;

	if (options.replace) {
		window.history.replaceState(null, '', to);
	} else {
		window.history.pushState(null, '', to);
	}

	router.path = to;
}

export function handleLink(event: MouseEvent, href: string): void {
	if (
		event.defaultPrevented ||
		event.button !== 0 ||
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey
	) {
		return;
	}

	event.preventDefault();
	navigate(href);
}

if (typeof window !== 'undefined') {
	window.addEventListener('popstate', () => {
		router.path = window.location.pathname;
	});
}
