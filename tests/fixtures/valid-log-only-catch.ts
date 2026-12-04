declare function reportError(error: unknown): void;

export async function loadAll(load: () => Promise<string>): Promise<string[]> {
	return Promise.all([
		load().catch((error: unknown) => {
			console.error("Load failed", error);
			throw error;
		}),
		load().catch((error: unknown) => {
			console.error("Load failed, using the default", error);
			return "default";
		}),
		load().catch((error: unknown) => {
			throw new Error("Load failed", { cause: error });
		}),
		load().catch((error: unknown) => {
			reportError(error);
			return "";
		}),
		load().finally(() => console.info("Load settled")),
	]);
}
