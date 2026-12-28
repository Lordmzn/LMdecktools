/**
 * Copy text, and say whether it worked (#147). The browser can refuse, and without
 * a secure connection there is no clipboard at all.
 */
export async function copyText(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
