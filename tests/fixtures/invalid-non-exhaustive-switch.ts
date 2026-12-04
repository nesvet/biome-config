type Direction = "up" | "down";

export function step(direction: Direction): number {
	switch (direction) {
		case "up":
			return 1;
	}

	return 0;
}
