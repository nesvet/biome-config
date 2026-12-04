export class Cache {
	#entries = new Map<string, string>();
	static #instances = 0;
	readonly #name: string;

	protected ttl: number;
	public readonly label: string;

	private constructor(name: string, ttl: number) {
		Cache.#instances += 1;
		this.#name = name;
		this.ttl = ttl;
		this.label = name;
	}

	static create(name: string): Cache {
		return new Cache(name, 60);
	}

	get #size(): number {
		return this.#entries.size;
	}

	#evict(key: string): void {
		this.#entries.delete(key);
	}

	describe(): string {
		this.#evict(this.#name);
		return `${this.#name}: ${this.#size}`;
	}
}
