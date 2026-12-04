export function nextId(generate: () => string): string {
	let id = "x1234";
	id = generate();
	return id;
}
