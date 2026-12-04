export async function loadAll(load: () => Promise<string>): Promise<unknown[]> {
	return Promise.all([
		load().catch(console.error),
		load().catch(console.log),
		load().catch(console.warn),
		load().catch((error: unknown) => console.error(error)),
		load().catch((error: unknown) => {
			console.error("Load failed", error);
		}),
	]);
}
