export function retry(attempt: number): boolean {
	let MAX_RETRIES = 3;
	MAX_RETRIES += 1;

	return attempt < MAX_RETRIES;
}
