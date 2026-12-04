export class Cache {
	private entries = new Map<string, string>();
	private static instances = 0;

	constructor(
		private readonly name: string,
		private ttl: number,
	) {
		Cache.instances += 1;
	}

	private get size(): number {
		return this.entries.size;
	}

	private set limit(value: number) {
		this.ttl = value;
	}

	private evict(key: string): void {
		this.entries.delete(key);
	}

	describe(): string {
		this.limit = this.size;
		this.evict(this.name);
		return `${this.name}: ${this.ttl}`;
	}
}
