export async function loadText(): Promise<string> {
	return "ok";
}

export function run(): void {
	loadText();
}

export async function runInOrder(): Promise<void> {
	loadText();
}
