export function check(value: string): void {
	if (!value) {
		new Error("Missing value");
	}
}
