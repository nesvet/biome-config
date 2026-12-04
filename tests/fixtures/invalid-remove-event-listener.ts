export function detach(target: EventTarget): void {
	target.removeEventListener("click", () => {});
}
