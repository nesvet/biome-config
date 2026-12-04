export function label(value: number): string {
	switch (value) {
		case 0:
		default:
			return "other";
		case 1:
			return "one";
	}
}
