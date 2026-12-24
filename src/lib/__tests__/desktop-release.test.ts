import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { changesOf, latestJson, versionOf } from '../../../scripts/desktop-release';

/** What the release workflow publishes for "Check for updates" (#125). */

const read = (file: string) => readFileSync(file, 'utf8');
const version = versionOf(read('src-tauri/Cargo.toml'));

describe('a desktop release', () => {
	it('has a changelog entry for the current version', () => {
		expect(changesOf(read('src-tauri/CHANGELOG.md'), version).length).toBeGreaterThan(20);
		expect(() => changesOf(read('src-tauri/CHANGELOG.md'), '99.0.0')).toThrow('99.0.0');
	});

	it('states the size of each download and refuses an unsigned one', () => {
		const latest = latestJson({
			version: '1.2.3',
			date: '2026-12-24T12:00:00.000Z',
			read: (file: string) => ({ size: file.length, signature: 'signed' })
		});
		expect(Object.keys(latest.platforms)).toEqual([
			'darwin-aarch64',
			'darwin-x86_64',
			'windows-x86_64'
		]);
		expect(latest.platforms['windows-x86_64']).toEqual({
			url: 'https://github.com/Lordmzn/LMdecktools/releases/download/desktop-v1.2.3/LM-Deck-Tools-windows.exe',
			signature: 'signed',
			size: 'LM-Deck-Tools-windows.exe'.length
		});
		expect(() =>
			latestJson({ version, date: '', read: () => ({ size: 1, signature: '' }) })
		).toThrow('not signed');
	});

	it('is looked for in one place, and only with a version inside the signature', () => {
		const { updater } = JSON.parse(read('src-tauri/tauri.conf.json')).plugins;
		expect(updater.endpoints).toEqual([
			'https://github.com/Lordmzn/LMdecktools/releases/latest/download/latest.json'
		]);
		expect(updater.requireSignedVersion).toBe(true);
	});
});
