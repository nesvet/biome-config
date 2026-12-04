export function attach(form: HTMLFormElement, save: () => Promise<void>): void {
	form.addEventListener("submit", async (event) => {
		await save();
		event.preventDefault();
	});
}
