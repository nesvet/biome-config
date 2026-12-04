import { spawnSync } from "node:child_process";

// Fixtures intentionally contain directives that the package is meant to report.
const comment = String.raw`(^|[[:space:]])(//+|/\*+|\*|<!--|#)[[:blank:]]*`;
const broadSuppression = [
	"biome-ignore-all[[:blank:]]+lint([/:]|[[:blank:]]|$)",
	"biome-ignore(-start)?[[:blank:]]+lint(/[[:alnum:]-]+)?[[:blank:]]*:",
	"@ts-nocheck([^[:alnum:]_-]|$)",
].join("|");
const result = spawnSync(
	"git",
	[
		"grep",
		"-nI",
		"-E",
		`${comment}(${broadSuppression})`,
		"--",
		...[
			"js",
			"jsx",
			"mjs",
			"cjs",
			"ts",
			"tsx",
			"mts",
			"cts",
			"css",
			"html",
			"vue",
			"svelte",
			"astro",
			"grit",
			"jsonc",
			"yaml",
			"yml",
		].map((extension) => `:(glob)**/*.${extension}`),
		":(exclude,glob)tests/**/fixtures/**",
	],
	{ stdio: "inherit" },
);

if (result.error) throw result.error;
if (result.status === 0)
	console.error(
		"Use a rule-specific Biome suppression or fix the TypeScript error.",
	);
process.exit(result.status === 1 ? 0 : result.status || 1);
