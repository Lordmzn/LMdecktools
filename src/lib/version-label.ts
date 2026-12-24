import type { Version } from './versions';
import { dateAndTime } from './when';

/** What to call a version in a sentence: its name in quotes, or when it was saved. */
export function versionLabel(version: Version): string {
	return version.name ? `“${version.name}”` : dateAndTime(version.saved_at);
}
