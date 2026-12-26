/** How many cards a grid starts with, and how many each scroll to the end adds. */
const PAGE_SIZE = 50;

/**
 * Show a long list a piece at a time, adding more as the end of it comes near.
 *
 * Call it while a component is being set up. `total` and `resetOn` are read
 * reactively: when anything in `resetOn` changes (a filter, a sort), the list is
 * a different one and starts again from its first page.
 */
export function scrollPages(total: () => number, resetOn: () => unknown[]) {
	let shown = $state(PAGE_SIZE);
	const hasMore = $derived(shown < total());

	$effect(() => {
		resetOn();
		shown = PAGE_SIZE;
	});

	return {
		get shown() {
			return shown;
		},
		get hasMore() {
			return hasMore;
		},
		/** Goes on the element after the last card, as `use:pages.sentinel`. */
		sentinel(element: HTMLElement) {
			const observer = new IntersectionObserver(
				(entries) => {
					if (entries[0].isIntersecting && hasMore) shown += PAGE_SIZE;
				},
				{ rootMargin: '200px' }
			);
			observer.observe(element);
			return { destroy: () => observer.disconnect() };
		}
	};
}
