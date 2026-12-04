export function flatten(rows: number[][]): number[] {
	return rows.flatMap((row) => row);
}
