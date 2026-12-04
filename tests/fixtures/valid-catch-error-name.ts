export function parse(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch (error) {
		throw new Error("Invalid JSON", { cause: error });
	}
}

export function parseOr(text: string, fallback: unknown): unknown {
	try {
		return JSON.parse(text);
	} catch (_) {
		return fallback;
	}
}

export async function readConfig(
	load: () => Promise<string>,
): Promise<unknown> {
	const text = await load().catch((loadError: unknown) => {
		throw new Error("Cannot load the config", { cause: loadError });
	});

	try {
		return JSON.parse(text);
	} catch (error_) {
		const error = new Error("Invalid config", { cause: error_ });

		throw error;
	}
}
