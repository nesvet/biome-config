import * as self from "./invalid-self-import.ts";

export const value = 1;

export function read(): number {
	return self.value;
}
