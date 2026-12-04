export function run(task: () => void): void {
	try {
		task();
	} catch (error) {
		throw error;
	}
}
