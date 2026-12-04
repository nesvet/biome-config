export function add(total: number, step: number): number {
	let sum = total;
	sum += sum + step;
	return sum;
}
