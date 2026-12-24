import * as m from './paraglide/messages';
import type { VersionStatus } from './store.svelte';
import type { Version } from './versions';
import { dateAndTime } from './when';

/** What to call a version in a sentence: its name in quotes, or when it was saved. */
export function versionLabel(version: Version): string {
	return version.name ? `“${version.name}”` : dateAndTime(version.saved_at);
}

/** Where things stand against the last version, in a sentence. */
export function versionSummary({ last, parts, changed }: VersionStatus): string {
	if (!last) return m.versions_none_yet();
	const version = versionLabel(last);
	if (changed === 1) return m.versions_changed_since_one({ count: 1, version });
	if (changed > 1) return m.versions_changed_since_other({ count: changed, version });
	return parts.length > 0
		? m.versions_decks_changed_since({ version })
		: m.versions_unchanged_since({ version });
}
