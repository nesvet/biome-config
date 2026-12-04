export function isComment(line: string): boolean {
	return line.charAt(0) === "//";
}
