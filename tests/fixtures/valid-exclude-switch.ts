// Biome 2.6.8 and later report every case below as unreachable under `noUnnecessaryConditions`, which is why the rule is off.

type Request = {
	guestName: string;
	guestEmail: string;
	locale: string;
};

type FieldErrors = Partial<Record<keyof Request, string>>;

type GuestField = Exclude<keyof FieldErrors, "locale">;

export function fieldLabel(field: GuestField): string {
	switch (field) {
		case "guestName":
			return "Name";
		case "guestEmail":
			return "Email";
	}
}
