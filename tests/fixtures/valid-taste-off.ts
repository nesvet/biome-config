type User = {
	address?: { city: string };
};

export function readCity(user: User): string | undefined {
	return user.address && user.address.city;
}

export function clampHeight(height: number): number {
	return height > 50 ? 50 : height;
}

export function greet(name: string): string {
	return "Hello " + name + "!";
}

export class Counter {
	static start = 0;

	static next(): number {
		return this.start + 1;
	}

	value = 0;
}
