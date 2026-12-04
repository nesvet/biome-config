import { describe, expect, test } from "bun:test";

export function double(value: number): number {
	return value * 2;
}

describe("double", () => {
	test("doubles", () => {
		expect(double(2)).toBe(4);
	});
});
