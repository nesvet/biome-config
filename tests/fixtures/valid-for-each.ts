export function copyInto(values: string[], sink: string[]): void {
	values.forEach((value) => {
		sink.push(value);
	});
}
