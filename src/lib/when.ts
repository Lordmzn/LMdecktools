/** Moments as a person would say them, in the page's language. */

import * as m from '$lib/paraglide/messages';
import { languageTag } from '$lib/paraglide/runtime';

/** "3 hours ago". */
export function timeAgo(timestamp: number, now: number): string {
	const minutes = Math.floor((now - timestamp) / 60_000);
	if (minutes < 1) return m.time_just_now();
	if (minutes < 60) return m.time_minutes_ago({ count: minutes });
	const hours = Math.floor(minutes / 60);
	if (hours < 24) return m.time_hours_ago({ count: hours });
	return m.time_days_ago({ count: Math.floor(hours / 24) });
}

/** "24 Dec 2026, 10:30". */
export function dateAndTime(timestamp: number): string {
	return new Intl.DateTimeFormat(languageTag() === 'it-it' ? 'it' : 'en-GB', {
		dateStyle: 'medium',
		timeStyle: 'short'
	}).format(timestamp);
}
