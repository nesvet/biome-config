export function settle(task: Promise<number>): Promise<number> {
	return task.finally(() => {
		return 0;
	});
}
