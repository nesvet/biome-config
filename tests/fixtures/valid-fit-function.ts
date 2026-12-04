function fit(width: number, limit: number): number {
	return Math.min(width, limit);
}

export const columnWidth = fit(120, 80);
