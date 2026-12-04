export function sortScores(scores: number[]): number[] {
	return scores.toSorted((left, right) => left > right);
}
