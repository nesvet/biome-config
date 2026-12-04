import { beforeEach, describe, expect, test } from "bun:test";

describe("counter", () => {
	let count = 0;

	beforeEach(() => {
		count = 0;
	});
	beforeEach(() => {
		count = 1;
	});
	test("starts at one", () => {
		expect(count).toBe(1);
	});
});
