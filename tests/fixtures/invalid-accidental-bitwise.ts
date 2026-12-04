export function readName(user: { name?: string }): unknown {
	return user & user.name;
}
