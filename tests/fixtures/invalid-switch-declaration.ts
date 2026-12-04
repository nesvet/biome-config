export function pick(choice: number): number {
	switch (choice) {
		case 0:
			function first(): number {
				return 1;
			}
			return first();
		case 2:
			return first();
	}

	return 0;
}
