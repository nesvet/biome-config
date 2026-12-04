export function position(names: string[]): number {
	return names.findIndex((name) => name === "foo");
}
