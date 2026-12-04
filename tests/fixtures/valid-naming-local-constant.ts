export function retry(attempt: number): boolean {
	const MAX_RETRIES = 3;

	return attempt < MAX_RETRIES;
}
