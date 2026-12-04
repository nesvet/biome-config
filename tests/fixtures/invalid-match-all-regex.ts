export function findWords(text: string): string[] {
	return Array.from(text.matchAll(/\w+/), (match) => match[0]);
}
