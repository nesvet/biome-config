export function settle(
	task: Promise<void>,
	cleanup: () => Promise<void>,
): Promise<void> {
	return task.finally(async () => {
		await cleanup();
	});
}
