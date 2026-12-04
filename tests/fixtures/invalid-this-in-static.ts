export class Counter {
	static start = 0;

	static next(): number {
		return this.start + 1;
	}
}
