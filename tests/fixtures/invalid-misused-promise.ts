export async function check(promise: Promise<boolean>): Promise<number> {
	if (promise) {
		return 1;
	}

	return 0;
}
