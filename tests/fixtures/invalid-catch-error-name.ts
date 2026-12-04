export function parse(text: string): unknown {
	try {
		return JSON.parse(text);
	} catch (err) {
		throw new Error("Invalid JSON", { cause: err });
	}
}
