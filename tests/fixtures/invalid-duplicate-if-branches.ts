export function handle(value: string, doThing: () => void): void {
	if (value === "a") {
		doThing();
	} else if (value === "b") {
		doThing();
	}
}
