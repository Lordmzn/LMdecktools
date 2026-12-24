import type { Section } from './card-entry';
import * as m from './paraglide/messages';

/** What a deck section is called on screen. */
export function sectionName(section: Section): string {
	switch (section) {
		case 'commander':
			return m.section_commander();
		case 'sideboard':
			return m.section_sideboard();
		default:
			return m.section_main();
	}
}
