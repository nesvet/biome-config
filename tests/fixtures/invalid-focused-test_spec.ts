import { describe, expect, it } from "bun:test";

describe.only("sum", () => {
	it("adds", () => {
		expect(1 + 1).toBe(2);
	});
});
