export function attach(
	button: HTMLButtonElement,
	save: () => Promise<void>,
): void {
	button.addEventListener("click", async (event) => {
		await save();
		(event.currentTarget as HTMLButtonElement).disabled = false;
	});
}
