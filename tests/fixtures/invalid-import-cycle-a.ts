import { pong } from "./invalid-import-cycle-b.ts";

export function ping(): string {
	return pong();
}
