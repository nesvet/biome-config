import { ping } from "./invalid-import-cycle-a.ts";

export function pong(): string {
	return typeof ping;
}
