/**
 * What a browser does for a page by itself and the desktop app's window has to
 * be told (#92): remember the language, and save before the page goes away.
 */

import { i18n } from '$lib/i18n';
import { isAvailableLanguageTag, languageTag } from '$lib/paraglide/runtime';

const LANGUAGE_KEY = 'lmdt-language';
/** Set for as long as the window lives, reloads included. */
const STARTED_KEY = 'lmdt-started';

/** The window opens on the English page, so this decides whether to stay there. */
function preferredLanguage() {
	const chosen = localStorage.getItem(LANGUAGE_KEY);
	if (isAvailableLanguageTag(chosen)) return chosen;
	return navigator.language.toLowerCase().startsWith('it') ? 'it-it' : 'en';
}

/**
 * Set the window up. True when the page is about to be replaced by the same one
 * in another language, and starting anything on it would be wasted.
 */
export function prepareWindow(save: () => Promise<void>): boolean {
	// Only there in a "secure context", which not every system's window claims to be.
	crypto.randomUUID ??= uuid;

	if (!sessionStorage.getItem(STARTED_KEY)) {
		sessionStorage.setItem(STARTED_KEY, '1');
		const language = preferredLanguage();
		if (language !== languageTag()) {
			location.replace(i18n.resolveRoute(i18n.route(location.pathname), language));
			return true;
		}
	}
	localStorage.setItem(LANGUAGE_KEY, languageTag());

	// Switching language loads a new page, and an edit made just before it may
	// still be on its way to the files.
	document.addEventListener(
		'click',
		(event) => {
			const link = (event.target as Element | null)?.closest?.('a[data-sveltekit-reload]');
			if (!(link instanceof HTMLAnchorElement)) return;
			event.preventDefault();
			event.stopPropagation();
			void save().finally(() => location.assign(link.href));
		},
		true
	);
	return false;
}

/** RFC 9562 version 4, from the random source that is always there. */
function uuid(): `${string}-${string}-${string}-${string}-${string}` {
	const bytes = crypto.getRandomValues(new Uint8Array(16));
	bytes[6] = (bytes[6] & 0x0f) | 0x40;
	bytes[8] = (bytes[8] & 0x3f) | 0x80;
	const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
