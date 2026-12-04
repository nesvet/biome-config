export function report(message: string): void {
	console.group(message);
	console.info(message);
	console.warn(message);
	console.error(message);
	console.groupEnd();
}
