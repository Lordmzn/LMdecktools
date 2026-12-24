/**
 * The app's side of the bridge to `src-tauri/` (#92).
 *
 * The only module that talks to Tauri. Its API is imported when first needed, so
 * the web app never downloads it, and tests replace this module whole.
 */

import { decodeUpdate, encodeUpdate } from '../share-envelope';
import type { Version } from '../versions';
import type { FolderBackend, FolderChange, FolderFile } from './folder-sync';

/** Whether this page is running in the desktop app's window. */
export function isDesktop(): boolean {
	return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export interface OpenedFolder {
	path: string;
	/** The folder used last time is gone, and nothing was opened in its place. */
	missing: boolean;
	document: Uint8Array | null;
	index: string | null;
}

async function call<T>(command: string, args?: Record<string, unknown>): Promise<T> {
	const { invoke } = await import('@tauri-apps/api/core');
	return invoke<T>(command, args);
}

/** Open the folder at `path`, or the usual one. */
export async function openFolder(path?: string): Promise<OpenedFolder> {
	const opened = await call<Omit<OpenedFolder, 'document'> & { document: string | null }>(
		'folder_open',
		{ path: path ?? null }
	);
	return { ...opened, document: opened.document === null ? null : decodeUpdate(opened.document) };
}

/** Let the person pick a folder. Null when they close the dialog. */
export function chooseFolder(): Promise<string | null> {
	return call('folder_choose');
}

/** Show the folder in Finder or Explorer. */
export function revealFolder(): Promise<void> {
	return call('folder_reveal');
}

/** Put bytes aside in the folder's hidden part. */
export function keepInFolder(name: string, content: Uint8Array): Promise<void> {
	return call('folder_keep', { name, content: encodeUpdate(content) });
}

/** The desktop's lasting history of saved versions (#122). */
export interface HistoryBackend {
	list(): Promise<Version[]>;
	/** `text` is the deck or collection as its file would say it. */
	add(version: Version, text: string): Promise<void>;
	read(id: string): Promise<string | null>;
}

export const historyBackend: HistoryBackend = {
	list: async () => {
		const versions =
			await call<(Omit<Version, 'name'> & { name: string | null })[]>('history_list');
		return versions.map((version) => ({ ...version, name: version.name ?? undefined }));
	},
	add: ({ id, target, name, saved_at }, text) =>
		call('history_add', { version: { id, target, name: name ?? null, saved_at }, text }),
	read: (id) => call('history_read', { id })
};

/** The open folder, as the sync sees it. */
export const folderBackend: FolderBackend = {
	readFiles: () => call<FolderFile[]>('folder_read_files'),
	save: ({ document, removes, writes }: FolderChange) =>
		call<string[]>('folder_save', {
			document: document ? encodeUpdate(document) : null,
			removes,
			writes
		}),
	saveIndex: (index) => call('folder_save_index', { index })
};

/** Call back whenever a file in the folder changed. Returns how to stop. */
export async function onFolderChanged(changed: () => void): Promise<() => void> {
	const { listen } = await import('@tauri-apps/api/event');
	return listen('folder-changed', changed);
}

/** Save a download where the person says. False when they change their mind. */
export async function saveAs(name: string, content: Blob): Promise<boolean> {
	const bytes = new Uint8Array(await content.arrayBuffer());
	return call('save_as', { name, content: encodeUpdate(bytes) });
}

/**
 * Hold the window open until `task` is done, but not for longer than a person
 * would wait before deciding that the app hangs.
 */
export async function beforeClose(task: () => Promise<void>): Promise<void> {
	const { getCurrentWindow } = await import('@tauri-apps/api/window');
	await getCurrentWindow().onCloseRequested(async () => {
		await Promise.race([task(), new Promise((resolve) => setTimeout(resolve, 3000))]);
	});
}
