export function joinWords(text: string): string {
	return text.replaceAll(/\s+/, ",");
}
