/** A folder in memory, with the same promises as the real one. For tests. */
import type { Version } from '../../versions';
import type { FolderBackend, FolderChange, FolderFile } from '../folder-sync';

export class MemoryBackend implements FolderBackend {
	files = new Map<string, string>();
	document: Uint8Array | null = null;
	index: string | null = null;
	history = new Map<string, { version: Version; files: Record<string, string> }>();
	/** Runs before a save reaches the disk, to act as somebody getting there first. */
	beforeSave: (() => void) | null = null;

	async readFiles(): Promise<FolderFile[]> {
		return [...this.files].map(([path, text]) => ({ path, text }));
	}

	async save(change: FolderChange): Promise<string[]> {
		const interrupt = this.beforeSave;
		this.beforeSave = null;
		interrupt?.();

		if (change.document) this.document = change.document;
		const stale: string[] = [];
		for (const { path, expected } of change.removes) {
			const now = this.files.get(path);
			if (now !== undefined && now !== expected) stale.push(path);
			else this.files.delete(path);
		}
		for (const { path, text, expected } of change.writes) {
			if ((this.files.get(path) ?? null) !== expected) stale.push(path);
			else this.files.set(path, text);
		}
		return stale;
	}

	async saveIndex(index: string): Promise<void> {
		this.index = index;
	}
}
