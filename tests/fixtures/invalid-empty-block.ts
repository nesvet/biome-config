export function attempt(task: () => void): void {
	try {
		task();
	} catch {}
}
