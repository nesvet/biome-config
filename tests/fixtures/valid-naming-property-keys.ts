export type TokenResponse = {
	access_token: string;
	ExpiresIn: number;
};

export const response: TokenResponse = {
	access_token: "token",
	ExpiresIn: 3600,
};
