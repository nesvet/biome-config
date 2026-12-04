import { type SpawnSyncReturns, spawnSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const testsRoot = join(packageRoot, "tests");
const biome = join(packageRoot, "node_modules", ".bin", "biome");

type InvalidFixture = {
	path: string;
	diagnostic: string;
};

function runCheck(cwd: string, paths: string[], extraArgs: string[] = []): SpawnSyncReturns<string> {
	return spawnSync(biome, ["check", ...extraArgs, ...paths], {
		cwd,
		encoding: "utf8"
	});
}

function combinedOutput(result: SpawnSyncReturns<string>): string {
	return `${result.stdout}\n${result.stderr}`;
}

function assertValid(cwd: string, paths: string[], label: string): void {
	const result = runCheck(cwd, paths, ["--diagnostic-level=info"]);

	if (result.status !== 0) {
		console.error(`Expected valid fixtures to pass (${label}):\n`, result.stdout, result.stderr);
		process.exit(1);
	}
}

function assertPassesErrorOnWarnings(cwd: string, paths: string[], label: string): void {
	const result = runCheck(cwd, paths, ["--error-on-warnings"]);

	if (result.status !== 0) {
		console.error(`Expected fixtures to pass with --error-on-warnings (${label}):\n`, result.stdout, result.stderr);
		process.exit(1);
	}
}

function assertNoDefaultExportOff(cwd: string, paths: string[], label: string): void {
	const result = runCheck(cwd, paths, ["--error-on-warnings"]);
	const output = combinedOutput(result);

	if (result.status !== 0 || output.includes("noDefaultExport")) {
		console.error(`Expected config fixtures to pass without noDefaultExport (${label}):\n`, result.stdout, result.stderr);
		process.exit(1);
	}
}

function assertInvalidCases(cwd: string, cases: InvalidFixture[], label: string): void {
	for (const { path, diagnostic } of cases) {
		const result = runCheck(cwd, [path]);

		if (!combinedOutput(result).includes(diagnostic)) {
			console.error(`Expected ${diagnostic} diagnostic (${label}): ${path}\n`, result.stdout, result.stderr);
			process.exit(1);
		}
	}
}

assertValid(
	testsRoot,
	[
		"fixtures/valid.ts",
		"fixtures/react.tsx",
		"fixtures/valid-unused-underscore.ts",
		"fixtures/valid-fs-import.ts",
		"fixtures/valid-type.ts",
		"fixtures/valid-imports.ts",
		"fixtures/sibling.ts",
		"fixtures/valid-naming-env.ts",
		"fixtures/valid-naming-const-component.tsx",
		"fixtures/valid-bun-global.js",
		"fixtures/valid-exclude-switch.ts",
		"fixtures/valid-braceless-if.ts",
		"fixtures/valid-async-without-await.ts",
		"fixtures/valid-for-each.ts",
		"fixtures/valid-sort-without-compare.ts",
		"fixtures/valid-naming-property-keys.ts",
		"fixtures/valid-bare-import-first.ts"
	],
	"base"
);

assertPassesErrorOnWarnings(testsRoot, ["fixtures/valid-naming-env.ts", "fixtures/valid-naming-const-component.tsx"], "naming");

assertNoDefaultExportOff(testsRoot, ["fixtures/valid.config.ts", "fixtures/valid.config.js", "fixtures/valid-css-module.d.ts"], "config and ambient default export");

assertInvalidCases(
	testsRoot,
	[
		{ path: "fixtures/invalid-naming.ts", diagnostic: "useNamingConvention" },
		{ path: "fixtures/invalid-naming-variable-snake.ts", diagnostic: "useNamingConvention" },
		{ path: "fixtures/invalid-naming-let-pascal.ts", diagnostic: "useNamingConvention" },
		{ path: "fixtures/invalid-default-export.ts", diagnostic: "noDefaultExport" },
		{ path: "fixtures/invalid-eval.ts", diagnostic: "noGlobalEval" },
		{ path: "fixtures/invalid-implied-eval.ts", diagnostic: "noImpliedEval" },
		{ path: "fixtures/invalid-undeclared-variable.js", diagnostic: "noUndeclaredVariables" },
		{ path: "fixtures/invalid-react-key.tsx", diagnostic: "useJsxKeyInIterable" },
		{ path: "fixtures/invalid-hook-conditional.tsx", diagnostic: "useHookAtTopLevel" },
		{ path: "fixtures/invalid-unused-import.ts", diagnostic: "noUnusedImports" },
		{ path: "fixtures/invalid-parameter-assign.ts", diagnostic: "noParameterAssign" },
		{ path: "fixtures/invalid-interface.ts", diagnostic: "useConsistentTypeDefinitions" },
		{ path: "fixtures/invalid-floating-promise.ts", diagnostic: "noFloatingPromises" },
		{ path: "fixtures/invalid-imports.ts", diagnostic: "organizeImports" },
		{ path: "fixtures/invalid-math-min-max.ts", diagnostic: "useMathMinMax" },
		{ path: "fixtures/invalid-loop-func.ts", diagnostic: "noLoopFunc" },
		{ path: "fixtures/invalid-evolving-types.ts", diagnostic: "noEvolvingTypes" },
		{ path: "fixtures/invalid-unassigned-variable.ts", diagnostic: "noUnassignedVariables" },
		{ path: "fixtures/invalid-throw-new-error.ts", diagnostic: "useThrowNewError" },
		{ path: "fixtures/invalid-error-cause.ts", diagnostic: "useErrorCause" },
		{ path: "fixtures/invalid-inner-text.ts", diagnostic: "useDomNodeTextContent" },
		{ path: "fixtures/invalid-property-init.css", diagnostic: "noInvalidPropertyInitValue" },
		{ path: "fixtures/invalid-missing-throw.ts", diagnostic: "noMissingThrow" },
		{ path: "fixtures/invalid-object-literal-comparison.ts", diagnostic: "noObjectLiteralComparison" },
		{ path: "fixtures/invalid-uninvoked-array-callback.ts", diagnostic: "noUninvokedArrayCallback" },
		{ path: "fixtures/invalid-replace-all-regex.ts", diagnostic: "useGlobalRegexInReplaceAll" },
		{ path: "fixtures/invalid-match-all-regex.ts", diagnostic: "useGlobalRegexInMatchAll" },
		{ path: "fixtures/invalid-fetch-options.ts", diagnostic: "noInvalidFetchOptions" },
		{ path: "fixtures/invalid-remove-event-listener.ts", diagnostic: "noInvalidRemoveEventListener" },
		{ path: "fixtures/invalid-await-in-promise-methods.ts", diagnostic: "noAwaitInPromiseMethods" },
		{ path: "fixtures/invalid-async-promise-finally.ts", diagnostic: "noAsyncPromiseFinally" },
		{ path: "fixtures/invalid-return-in-finally.ts", diagnostic: "noReturnInFinally" },
		{ path: "fixtures/invalid-boolean-sort-comparator.ts", diagnostic: "noBooleanSortComparator" },
		{ path: "fixtures/invalid-erasing-operation.ts", diagnostic: "noErasingOperation" },
		{ path: "fixtures/invalid-number-argument-range.ts", diagnostic: "noNumberArgumentOutOfRange" },
		{ path: "fixtures/invalid-character-comparison.ts", diagnostic: "useValidCharacterComparison" },
		{ path: "fixtures/invalid-late-event-control.ts", diagnostic: "noLateEventControl" },
		{ path: "fixtures/invalid-late-current-target.ts", diagnostic: "noLateCurrentTargetAccess" },
		{ path: "fixtures/invalid-duplicate-map-keys.yaml", diagnostic: "noDuplicateMapKeys" },
		{ path: "fixtures/invalid-constant-comparison.ts", diagnostic: "noConstantComparisons" },
		{ path: "fixtures/invalid-redundant-type-constituent.ts", diagnostic: "noRedundantTypeConstituents" },
		{ path: "fixtures/invalid-non-exhaustive-switch.ts", diagnostic: "useExhaustiveSwitchCases" }
	],
	"base"
);

const nodePresetRoot = join(testsRoot, "preset-node");

assertValid(nodePresetRoot, ["fixtures/valid-node-protocol.ts"], "preset-node");

assertInvalidCases(nodePresetRoot, [{ path: "fixtures/invalid-import-protocol.ts", diagnostic: "useNodejsImportProtocol" }], "preset-node");

const sandbox = mkdtempSync(join(tmpdir(), "biome-config-"));

try {
	copyFileSync(join(packageRoot, "biome.json"), join(sandbox, "biome.json"));
	writeFileSync(join(sandbox, "ok.ts"), "export const value = 1;\n");
	assertValid(sandbox, ["ok.ts"], "folder without git");

	const notePath = join(sandbox, "note.md");

	writeFileSync(notePath, "---\ntitle: Hello\n---\n\n# Doc\n\nOne line\nstays two.\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```js\nconst value = [1, 2, 3,];\n```\n");

	const noteWrite = runCheck(sandbox, ["note.md"], ["--write"]);

	if (noteWrite.status !== 0) {
		console.error("Expected note.md to format:\n", noteWrite.stdout, noteWrite.stderr);
		process.exit(1);
	}

	const note = readFileSync(notePath, "utf8");

	if (!note.startsWith("---\ntitle: Hello\n---\n") || !note.includes("One line\nstays two.") || note.includes("[1, 2, 3,]") || !note.includes("[1, 2, 3]")) {
		console.error("Expected note.md to keep frontmatter and the paragraph, and to drop the trailing comma:\n", note);
		process.exit(1);
	}

	const noteAgain = runCheck(sandbox, ["note.md"]);

	if (noteAgain.status !== 0) {
		console.error("Expected a second check of note.md to pass:\n", noteAgain.stdout, noteAgain.stderr);
		process.exit(1);
	}

	const yamlPath = join(sandbox, "sample.yaml");

	writeFileSync(yamlPath, "name: 'single'\n");

	const yamlWrite = runCheck(sandbox, ["sample.yaml"], ["--write"]);

	if (yamlWrite.status !== 0) {
		console.error("Expected sample.yaml to format:\n", yamlWrite.stdout, yamlWrite.stderr);
		process.exit(1);
	}

	const yaml = readFileSync(yamlPath, "utf8");

	if (!yaml.includes('name: "single"')) {
		console.error("Expected sample.yaml to use double quotes:\n", yaml);
		process.exit(1);
	}

	const yamlAgain = runCheck(sandbox, ["sample.yaml"]);

	if (yamlAgain.status !== 0) {
		console.error("Expected a second check of sample.yaml to pass:\n", yamlAgain.stdout, yamlAgain.stderr);
		process.exit(1);
	}

	writeFileSync(join(sandbox, "bad.md"), "# One\n\n### Skipped\n\n```\ncode\n```\n");

	const bad = runCheck(sandbox, ["bad.md"]);
	const badOutput = combinedOutput(bad);

	if (!badOutput.includes("useConsistentHeadingLevel") || !badOutput.includes("useFencedCodeLanguage")) {
		console.error("Expected Markdown nursery diagnostics:\n", bad.stdout, bad.stderr);
		process.exit(1);
	}

	const consumer = join(sandbox, "consumer");

	mkdirSync(join(consumer, ".claude"), { recursive: true });
	copyFileSync(join(packageRoot, "biome.json"), join(sandbox, "shared.json"));
	writeFileSync(join(consumer, "biome.json"), '{\n\t"extends": ["../shared.json"],\n\t"files": {\n\t\t"includes": ["**", "!**/dist"]\n\t}\n}\n');
	writeFileSync(join(consumer, ".claude", "settings.local.json"), '{\n  "permissions": {\n    "allow": [\n      "Bash(ls)"\n    ]\n  }\n}\n');

	const local = runCheck(consumer, ["."]);

	if (local.status !== 0) {
		console.error("Expected .claude/settings.local.json to be skipped even when the consumer sets its own files.includes:\n", local.stdout, local.stderr);
		process.exit(1);
	}

	const installed = join(sandbox, "node_modules", "@nesvet", "biome-config");
	const { files } = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8")) as { files: string[] };

	for (const entry of ["package.json", ...files]) {
		cpSync(join(packageRoot, entry), join(installed, entry), { recursive: true });
	}

	const source = 'import { readFile } from "fs/promises";\n\nexport function load(path: string) {\n\tconst file_path = path;\n\treturn readFile(file_path, "utf8");\n}\n';

	const byNameConsumers = [
		{ specifier: "@nesvet/biome-config", diagnostics: ["useNamingConvention"] },
		{ specifier: "@nesvet/biome-config/node", diagnostics: ["useNamingConvention", "useNodejsImportProtocol"] }
	];

	for (const { specifier, diagnostics } of byNameConsumers) {
		const byName = join(sandbox, specifier.replaceAll("/", "-"));

		mkdirSync(byName);
		writeFileSync(join(byName, "biome.json"), `{\n\t"extends": ["${specifier}"]\n}\n`);
		writeFileSync(join(byName, "load.ts"), source);
		assertInvalidCases(
			byName,
			diagnostics.map(diagnostic => ({ path: "load.ts", diagnostic })),
			`extends ${specifier}`
		);
	}
} finally {
	rmSync(sandbox, { recursive: true, force: true });
}

console.info("Fixture verification passed.");
