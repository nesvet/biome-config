export function getUser(cache: Map<string, string>): string | undefined {
	if (cache.has("user")) {
		return cache.get("users");
	}

	return undefined;
}
