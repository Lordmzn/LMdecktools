/**
 * Writes what a release of the desktop app needs besides the installers (#125):
 * `latest.json`, which "Check for updates" reads, and the release's text.
 *
 *     node scripts/desktop-release.ts <folder with the installers>
 */

import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const RELEASES = 'https://github.com/Lordmzn/LMdecktools/releases/download';

/** What each system updates itself with. The Mac app holds both kinds of chip. */
const UPDATES = {
	'darwin-aarch64': 'LM-Deck-Tools-mac.app.tar.gz',
	'darwin-x86_64': 'LM-Deck-Tools-mac.app.tar.gz',
	'windows-x86_64': 'LM-Deck-Tools-windows.exe'
};

/** The part of the changelog about one version. */
export function changesOf(changelog: string, version: string): string {
	const [, ...sections] = changelog.split(/^## /m);
	const section = sections.find((text) => text.split('\n')[0].trim() === version);
	const text = section?.split('\n').slice(1).join('\n').trim();
	if (!text) throw new Error(`The changelog says nothing about ${version}.`);
	return text;
}

interface Installer {
	size: number;
	signature: string;
}

/** `read(file)` returns the size and the signature of an installer. */
export function latestJson({
	version,
	date,
	read
}: {
	version: string;
	date: string;
	read: (file: string) => Installer;
}) {
	const platforms: Record<string, Installer & { url: string }> = {};
	for (const [platform, file] of Object.entries(UPDATES)) {
		const { size, signature } = read(file);
		if (!signature) throw new Error(`${file} is not signed.`);
		// The app shows the size before it downloads anything.
		platforms[platform] = { url: `${RELEASES}/desktop-v${version}/${file}`, signature, size };
	}
	return { version, pub_date: date, platforms };
}

export function versionOf(cargoToml: string): string {
	return /^version = "(.+)"$/m.exec(cargoToml)![1];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
	const folder = process.argv[2];
	const version = versionOf(readFileSync('src-tauri/Cargo.toml', 'utf8'));
	const latest = latestJson({
		version,
		date: new Date().toISOString(),
		read: (file) => ({
			size: statSync(join(folder, file)).size,
			signature: readFileSync(join(folder, `${file}.sig`), 'utf8').trim()
		})
	});
	writeFileSync(join(folder, 'latest.json'), JSON.stringify(latest, null, '\t') + '\n');
	const changes = changesOf(readFileSync('src-tauri/CHANGELOG.md', 'utf8'), version);
	writeFileSync(join(folder, 'changes.md'), changes + '\n');
}
