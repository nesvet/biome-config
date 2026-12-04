export async function loadBoth(
	first: Promise<string>,
	second: Promise<string>,
): Promise<string[]> {
	return Promise.all([await first, second]);
}
