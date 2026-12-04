export function fail(): Promise<never> {
	return Promise.reject("Request failed");
}
