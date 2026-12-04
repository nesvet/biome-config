export function send(): Promise<Response> {
	return fetch("/", { body: "name=value" });
}
