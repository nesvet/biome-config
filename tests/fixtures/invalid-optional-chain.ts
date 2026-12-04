type User = {
	address?: { city: string };
};

export function readCity(user: User): string | undefined {
	return user.address && user.address.city;
}
