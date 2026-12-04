import { type SpawnSyncReturns, spawnSync } from "node:child_process";
import {
	copyFileSync,
	cpSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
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

function runCheck(
	cwd: string,
	paths: string[],
	extraArgs: string[] = [],
): SpawnSyncReturns<string> {
	return spawnSync(biome, ["check", ...extraArgs, ...paths], {
		cwd,
		encoding: "utf8",
	});
}

function combinedOutput(result: SpawnSyncReturns<string>): string {
	return `${result.stdout}\n${result.stderr}`;
}

function assertValid(cwd: string, paths: string[], label: string): void {
	const result = runCheck(cwd, paths, [
		"--diagnostic-level=info",
		"--error-on-warnings",
	]);

	if (result.status !== 0) {
		console.error(
			`Expected valid fixtures to pass (${label}):\n`,
			result.stdout,
			result.stderr,
		);
		process.exit(1);
	}
}

function assertNoDefaultExportOff(
	cwd: string,
	paths: string[],
	label: string,
): void {
	const result = runCheck(cwd, paths, ["--error-on-warnings"]);
	const output = combinedOutput(result);

	if (result.status !== 0 || output.includes("noDefaultExport")) {
		console.error(
			`Expected config fixtures to pass without noDefaultExport (${label}):\n`,
			result.stdout,
			result.stderr,
		);
		process.exit(1);
	}
}

type RuleSetting = string | { level: string };
type LinterRules = Record<string, string | Record<string, RuleSetting>>;
type LinterSection = { linter?: { rules?: LinterRules } };

function assertErrorOrOff(configPath: string): void {
	const config = JSON.parse(
		readFileSync(configPath, "utf8"),
	) as LinterSection & { overrides?: LinterSection[] };
	const ruleSets = [
		config.linter?.rules,
		...(config.overrides ?? []).map((override) => override.linter?.rules),
	];

	for (const rules of ruleSets) {
		for (const groupRules of Object.values(rules ?? {})) {
			if (typeof groupRules === "string") continue;

			for (const [rule, setting] of Object.entries(groupRules)) {
				const level = typeof setting === "string" ? setting : setting.level;

				if (level !== "error" && level !== "off") {
					console.error(
						`Expected ${rule} in ${configPath} to be "error" or "off", got "${level}"`,
					);
					process.exit(1);
				}
			}
		}
	}
}

function assertInvalidCases(
	cwd: string,
	cases: InvalidFixture[],
	label: string,
): void {
	for (const { path, diagnostic } of cases) {
		const result = runCheck(
			cwd,
			[path],
			["--colors=off", "--max-diagnostics=none", "--reporter=json"],
		);
		const report = JSON.parse(result.stdout || "{}") as {
			diagnostics?: { category: string; severity: string }[];
		};
		const found = report.diagnostics?.some(
			(entry) =>
				entry.severity === "error" &&
				/^(lint|assist)\//.test(entry.category) &&
				entry.category.endsWith(`/${diagnostic}`),
		);

		if (result.status !== 1 || !found) {
			console.error(
				`Expected ${diagnostic} at error and exit 1 (${label}): ${path}\n`,
				result.stdout,
				result.stderr,
			);
			process.exit(1);
		}
	}
}

const pluginMessages = {
	logOnlyCatch: "This rejection handler only logs",
	privateModifier: "TypeScript `private` is erased",
};

function assertPluginFindings(
	cwd: string,
	path: string,
	message: string,
	expected: number,
	label: string,
): void {
	const result = runCheck(cwd, [path], ["--max-diagnostics=none"]);
	const found = combinedOutput(result).split(message).length - 1;

	if (found !== expected) {
		console.error(
			`Expected ${expected} findings of "${message}" in ${path}, got ${found} (${label}):\n`,
			result.stdout,
			result.stderr,
		);
		process.exit(1);
	}
}

assertErrorOrOff(join(packageRoot, "biome.json"));
assertErrorOrOff(join(packageRoot, "presets", "node.json"));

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
		"fixtures/valid-naming-local-constant.ts",
		"fixtures/valid-bun-global.js",
		"fixtures/valid-ambient-global.d.ts",
		"fixtures/valid-ambient-global.ts",
		"fixtures/valid-exclude-switch.ts",
		"fixtures/valid-braceless-if.ts",
		"fixtures/valid-async-without-await.ts",
		"fixtures/valid-for-each.ts",
		"fixtures/valid-sort-without-compare.ts",
		"fixtures/valid-naming-property-keys.ts",
		"fixtures/valid-bare-import-first.ts",
		"fixtures/valid-console-allowed.ts",
		"fixtures/valid-fit-function.ts",
		"fixtures/valid-test.test.ts",
		"fixtures/valid-catch-error-name.ts",
		"fixtures/valid-log-only-catch.ts",
		"fixtures/valid-private-modifier.ts",
		"fixtures/valid-taste.tsx",
		"fixtures/valid-taste-off.ts",
	],
	"base",
);

assertNoDefaultExportOff(
	testsRoot,
	[
		"fixtures/valid.config.ts",
		"fixtures/valid.config.js",
		"fixtures/valid-css-module.d.ts",
	],
	"config and ambient default export",
);

assertInvalidCases(
	testsRoot,
	[
		{ path: "fixtures/invalid-naming.ts", diagnostic: "useNamingConvention" },
		{
			path: "fixtures/invalid-naming-variable-snake.ts",
			diagnostic: "useNamingConvention",
		},
		{
			path: "fixtures/invalid-naming-let-pascal.ts",
			diagnostic: "useNamingConvention",
		},
		{
			path: "fixtures/invalid-naming-let-constant.ts",
			diagnostic: "useNamingConvention",
		},
		{
			path: "fixtures/invalid-default-export.ts",
			diagnostic: "noDefaultExport",
		},
		{ path: "fixtures/invalid-eval.ts", diagnostic: "noGlobalEval" },
		{ path: "fixtures/invalid-implied-eval.ts", diagnostic: "noImpliedEval" },
		{
			path: "fixtures/invalid-undeclared-variable.js",
			diagnostic: "noUndeclaredVariables",
		},
		{
			path: "fixtures/invalid-undeclared-variable.mjs",
			diagnostic: "noUndeclaredVariables",
		},
		{
			path: "fixtures/invalid-react-key.tsx",
			diagnostic: "useJsxKeyInIterable",
		},
		{
			path: "fixtures/invalid-hook-conditional.tsx",
			diagnostic: "useHookAtTopLevel",
		},
		{
			path: "fixtures/invalid-unused-import.ts",
			diagnostic: "noUnusedImports",
		},
		{
			path: "fixtures/invalid-parameter-assign.ts",
			diagnostic: "noParameterAssign",
		},
		{
			path: "fixtures/invalid-interface.ts",
			diagnostic: "useConsistentTypeDefinitions",
		},
		{
			path: "fixtures/invalid-floating-promise.ts",
			diagnostic: "noFloatingPromises",
		},
		{ path: "fixtures/invalid-imports.ts", diagnostic: "organizeImports" },
		{ path: "fixtures/invalid-loop-func.ts", diagnostic: "noLoopFunc" },
		{
			path: "fixtures/invalid-evolving-types.ts",
			diagnostic: "noEvolvingTypes",
		},
		{
			path: "fixtures/invalid-unassigned-variable.ts",
			diagnostic: "noUnassignedVariables",
		},
		{
			path: "fixtures/invalid-throw-new-error.ts",
			diagnostic: "useThrowNewError",
		},
		{ path: "fixtures/invalid-error-cause.ts", diagnostic: "useErrorCause" },
		{
			path: "fixtures/invalid-property-init.css",
			diagnostic: "noInvalidPropertyInitValue",
		},
		{ path: "fixtures/invalid-missing-throw.ts", diagnostic: "noMissingThrow" },
		{
			path: "fixtures/invalid-object-literal-comparison.ts",
			diagnostic: "noObjectLiteralComparison",
		},
		{
			path: "fixtures/invalid-uninvoked-array-callback.ts",
			diagnostic: "noUninvokedArrayCallback",
		},
		{
			path: "fixtures/invalid-replace-all-regex.ts",
			diagnostic: "useGlobalRegexInReplaceAll",
		},
		{
			path: "fixtures/invalid-match-all-regex.ts",
			diagnostic: "useGlobalRegexInMatchAll",
		},
		{
			path: "fixtures/invalid-fetch-options.ts",
			diagnostic: "noInvalidFetchOptions",
		},
		{
			path: "fixtures/invalid-remove-event-listener.ts",
			diagnostic: "noInvalidRemoveEventListener",
		},
		{
			path: "fixtures/invalid-await-in-promise-methods.ts",
			diagnostic: "noAwaitInPromiseMethods",
		},
		{
			path: "fixtures/invalid-async-promise-finally.ts",
			diagnostic: "noAsyncPromiseFinally",
		},
		{
			path: "fixtures/invalid-return-in-finally.ts",
			diagnostic: "noReturnInFinally",
		},
		{
			path: "fixtures/invalid-boolean-sort-comparator.ts",
			diagnostic: "noBooleanSortComparator",
		},
		{
			path: "fixtures/invalid-erasing-operation.ts",
			diagnostic: "noErasingOperation",
		},
		{
			path: "fixtures/invalid-number-argument-range.ts",
			diagnostic: "noNumberArgumentOutOfRange",
		},
		{
			path: "fixtures/invalid-character-comparison.ts",
			diagnostic: "useValidCharacterComparison",
		},
		{
			path: "fixtures/invalid-late-event-control.ts",
			diagnostic: "noLateEventControl",
		},
		{
			path: "fixtures/invalid-late-current-target.ts",
			diagnostic: "noLateCurrentTargetAccess",
		},
		{
			path: "fixtures/invalid-duplicate-map-keys.yaml",
			diagnostic: "noDuplicateMapKeys",
		},
		{
			path: "fixtures/invalid-constant-comparison.ts",
			diagnostic: "noConstantComparisons",
		},
		{
			path: "fixtures/invalid-redundant-type-constituent.ts",
			diagnostic: "noRedundantTypeConstituents",
		},
		{
			path: "fixtures/invalid-non-exhaustive-switch.ts",
			diagnostic: "useExhaustiveSwitchCases",
		},
		{
			path: "fixtures/invalid-array-literals.ts",
			diagnostic: "useArrayLiterals",
		},
		{ path: "fixtures/invalid-console.ts", diagnostic: "noConsole" },
		{
			path: "fixtures/invalid-heading-level.md",
			diagnostic: "useConsistentHeadingLevel",
		},
		{
			path: "fixtures/invalid-top-level-heading.md",
			diagnostic: "useSingleTopLevelHeading",
		},
		{
			path: "fixtures/invalid-fenced-language.md",
			diagnostic: "useFencedCodeLanguage",
		},
		{
			path: "fixtures/invalid-exhaustive-dependencies.tsx",
			diagnostic: "useExhaustiveDependencies",
		},
		{
			path: "fixtures/invalid-non-null-assertion.ts",
			diagnostic: "noNonNullAssertion",
		},
		{
			path: "fixtures/invalid-key-with-click-events.tsx",
			diagnostic: "useKeyWithClickEvents",
		},
		{ path: "fixtures/invalid-valid-anchor.tsx", diagnostic: "useValidAnchor" },
		{
			path: "fixtures/invalid-parse-int-radix.ts",
			diagnostic: "useParseIntRadix",
		},
		{ path: "fixtures/invalid-useless-catch.ts", diagnostic: "noUselessCatch" },
		{
			path: "fixtures/invalid-useless-constructor.ts",
			diagnostic: "noUselessConstructor",
		},
		{
			path: "fixtures/invalid-useless-switch-case.ts",
			diagnostic: "noUselessSwitchCase",
		},
		{
			path: "fixtures/invalid-useless-ternary.ts",
			diagnostic: "noUselessTernary",
		},
		{
			path: "fixtures/invalid-useless-fragment.tsx",
			diagnostic: "noUselessFragments",
		},
		{
			path: "fixtures/invalid-flat-map-identity.ts",
			diagnostic: "noFlatMapIdentity",
		},
		{
			path: "fixtures/invalid-useless-string-raw.ts",
			diagnostic: "noUselessStringRaw",
		},
		{
			path: "fixtures/invalid-unused-parameter.ts",
			diagnostic: "noUnusedFunctionParameters",
		},
		{
			path: "fixtures/invalid-unused-variable.ts",
			diagnostic: "noUnusedVariables",
		},
		{
			path: "fixtures/invalid-empty-block.ts",
			diagnostic: "noEmptyBlockStatements",
		},
		{
			path: "fixtures/invalid-focused-test.test.ts",
			diagnostic: "noFocusedTests",
		},
		{
			path: "fixtures/invalid-skipped-test.test.ts",
			diagnostic: "noSkippedTests",
		},
		{
			path: "fixtures/invalid-focused-test_spec.ts",
			diagnostic: "noFocusedTests",
		},
		{
			path: "fixtures/__tests__/invalid-skipped-test.ts",
			diagnostic: "noSkippedTests",
		},
		{
			path: "fixtures/invalid-exports-in-test.test.ts",
			diagnostic: "noExportsInTest",
		},
		{
			path: "fixtures/invalid-duplicate-test-hooks.test.ts",
			diagnostic: "noDuplicateTestHooks",
		},
		{
			path: "fixtures/invalid-identical-test-title.test.ts",
			diagnostic: "noIdenticalTestTitle",
		},
		{
			path: "fixtures/invalid-error-message.ts",
			diagnostic: "useErrorMessage",
		},
		{
			path: "fixtures/invalid-unused-instantiation.ts",
			diagnostic: "noUnusedInstantiation",
		},
		{
			path: "fixtures/invalid-import-cycle-a.ts",
			diagnostic: "noImportCycles",
		},
		{
			path: "fixtures/invalid-useless-assignment.ts",
			diagnostic: "noUselessAssignment",
		},
		{
			path: "fixtures/invalid-promise-reject.ts",
			diagnostic: "usePromiseRejectErrors",
		},
		{ path: "fixtures/invalid-self-import.ts", diagnostic: "noSelfImport" },
		{
			path: "fixtures/invalid-catch-error-name.ts",
			diagnostic: "useCatchErrorName",
		},
		{
			path: "fixtures/invalid-useless-type-assertion.ts",
			diagnostic: "noUselessTypeAssertion",
		},
		{ path: "fixtures/invalid-access-key.tsx", diagnostic: "noAccessKey" },
		{
			path: "fixtures/invalid-aria-hidden-on-focusable.tsx",
			diagnostic: "noAriaHiddenOnFocusable",
		},
		{ path: "fixtures/invalid-autofocus.tsx", diagnostic: "noAutofocus" },
		{
			path: "fixtures/invalid-distracting-element.tsx",
			diagnostic: "noDistractingElements",
		},
		{
			path: "fixtures/invalid-interactive-to-noninteractive-role.tsx",
			diagnostic: "noInteractiveElementToNoninteractiveRole",
		},
		{
			path: "fixtures/invalid-noninteractive-to-interactive-role.tsx",
			diagnostic: "noNoninteractiveElementToInteractiveRole",
		},
		{
			path: "fixtures/invalid-noninteractive-tabindex.tsx",
			diagnostic: "noNoninteractiveTabindex",
		},
		{
			path: "fixtures/invalid-positive-tabindex.tsx",
			diagnostic: "noPositiveTabindex",
		},
		{
			path: "fixtures/invalid-anchor-content.tsx",
			diagnostic: "useAnchorContent",
		},
		{
			path: "fixtures/invalid-aria-props.tsx",
			diagnostic: "useValidAriaProps",
		},
		{ path: "fixtures/invalid-aria-role.tsx", diagnostic: "useValidAriaRole" },
		{
			path: "fixtures/invalid-important-style.css",
			diagnostic: "noImportantStyles",
		},
		{ path: "fixtures/invalid-const-assign.ts", diagnostic: "noConstAssign" },
		{
			path: "fixtures/invalid-constant-clamp.ts",
			diagnostic: "noConstantMathMinMaxClamp",
		},
		{
			path: "fixtures/invalid-builtin-instantiation.ts",
			diagnostic: "noInvalidBuiltinInstantiation",
		},
		{
			path: "fixtures/invalid-string-case-mismatch.ts",
			diagnostic: "noStringCaseMismatch",
		},
		{
			path: "fixtures/invalid-switch-declaration.ts",
			diagnostic: "noSwitchDeclarations",
		},
		{
			path: "fixtures/invalid-unused-private-member.ts",
			diagnostic: "noUnusedPrivateClassMembers",
		},
		{
			path: "fixtures/invalid-void-element-children.tsx",
			diagnostic: "noVoidElementsWithChildren",
		},
		{
			path: "fixtures/invalid-exhaustive-dependencies-hook.ts",
			diagnostic: "useExhaustiveDependencies",
		},
		{
			path: "fixtures/invalid-graphql-named-operation.graphql",
			diagnostic: "useGraphqlNamedOperations",
		},
		{ path: "fixtures/invalid-is-nan.ts", diagnostic: "useIsNan" },
		{
			path: "fixtures/invalid-react-async-server-function.ts",
			diagnostic: "useReactAsyncServerFunction",
		},
		{ path: "fixtures/invalid-valid-typeof.ts", diagnostic: "useValidTypeof" },
		{
			path: "fixtures/invalid-misused-promise.ts",
			diagnostic: "noMisusedPromises",
		},
		{
			path: "fixtures/invalid-approximative-constant.ts",
			diagnostic: "noApproximativeNumericConstant",
		},
		{ path: "fixtures/invalid-comment-text.tsx", diagnostic: "noCommentText" },
		{ path: "fixtures/invalid-double-equals.ts", diagnostic: "noDoubleEquals" },
		{
			path: "fixtures/invalid-global-is-finite.ts",
			diagnostic: "noGlobalIsFinite",
		},
		{ path: "fixtures/invalid-global-is-nan.ts", diagnostic: "noGlobalIsNan" },
		{
			path: "fixtures/invalid-misrefactored-shorthand.ts",
			diagnostic: "noMisrefactoredShorthandAssign",
		},
		{ path: "fixtures/invalid-sparse-array.ts", diagnostic: "noSparseArray" },
		{ path: "fixtures/invalid-var.ts", diagnostic: "noVar" },
		{ path: "fixtures/invalid-is-array.ts", diagnostic: "useIsArray" },
		{
			path: "fixtures/invalid-inner-text.ts",
			diagnostic: "useDomNodeTextContent",
		},
		{
			path: "fixtures/invalid-accidental-bitwise.ts",
			diagnostic: "noAccidentalBitwiseOperators",
		},
		{
			path: "fixtures/invalid-array-delete.ts",
			diagnostic: "noArrayDelete",
		},
		{
			path: "fixtures/invalid-base-to-string.ts",
			diagnostic: "noBaseToString",
		},
		{
			path: "fixtures/invalid-chained-comparison.ts",
			diagnostic: "noChainedComparison",
		},
		{
			path: "fixtures/invalid-duplicate-if-branches.ts",
			diagnostic: "noDuplicateIfBranches",
		},
		{
			path: "fixtures/invalid-mismatched-map-key.ts",
			diagnostic: "noMismatchedMapKey",
		},
		{
			path: "fixtures/invalid-xor-exponentiation.ts",
			diagnostic: "noXorAsExponentiation",
		},
	],
	"base",
);

assertInvalidCases(
	testsRoot,
	[
		{ path: "fixtures/invalid-explicit-any.ts", diagnostic: "noExplicitAny" },
		{ path: "fixtures/invalid-ts-ignore.ts", diagnostic: "noTsIgnore" },
		{
			path: "fixtures/invalid-collection-brackets.ts",
			diagnostic: "noCollectionBracketAccess",
		},
		{
			path: "fixtures/invalid-duplicate-type.ts",
			diagnostic: "noDuplicateTypeConstituents",
		},
		{
			path: "fixtures/invalid-duplicate-export.ts",
			diagnostic: "noDuplicateExports",
		},
		{
			path: "fixtures/invalid-empty-re-export.ts",
			diagnostic: "noUselessReExportAll",
		},
	],
	"stricter rules",
);

assertPluginFindings(
	testsRoot,
	"fixtures/invalid-log-only-catch.ts",
	pluginMessages.logOnlyCatch,
	5,
	"base",
);
assertPluginFindings(
	testsRoot,
	"fixtures/invalid-private-modifier.ts",
	pluginMessages.privateModifier,
	7,
	"base",
);

const nodePresetRoot = join(testsRoot, "preset-node");

assertValid(nodePresetRoot, ["fixtures/valid-node-protocol.ts"], "preset-node");

assertInvalidCases(
	nodePresetRoot,
	[
		{
			path: "fixtures/invalid-import-protocol.ts",
			diagnostic: "useNodejsImportProtocol",
		},
	],
	"preset-node",
);

const sandbox = mkdtempSync(join(tmpdir(), "biome-config-"));

try {
	copyFileSync(join(packageRoot, "biome.json"), join(sandbox, "biome.json"));
	cpSync(join(packageRoot, "plugins"), join(sandbox, "plugins"), {
		recursive: true,
	});
	writeFileSync(join(sandbox, "ok.ts"), "export const value = 1;\n");
	assertValid(sandbox, ["ok.ts"], "folder without git");

	const notePath = join(sandbox, "note.md");

	writeFileSync(
		notePath,
		"---\ntitle: Hello\n---\n\n# Doc\n\nOne line\nstays two.\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n```js\nconst value = [1, 2, 3,];\n```\n",
	);

	const noteWrite = runCheck(sandbox, ["note.md"], ["--write"]);

	if (noteWrite.status !== 0) {
		console.error(
			"Expected note.md to format:\n",
			noteWrite.stdout,
			noteWrite.stderr,
		);
		process.exit(1);
	}

	const note = readFileSync(notePath, "utf8");

	if (
		!note.startsWith("---\ntitle: Hello\n---\n") ||
		!note.includes("One line\nstays two.") ||
		note.includes("[1, 2, 3,]") ||
		!note.includes("[1, 2, 3]")
	) {
		console.error(
			"Expected note.md to keep frontmatter and the paragraph, and to drop the trailing comma:\n",
			note,
		);
		process.exit(1);
	}

	const noteAgain = runCheck(sandbox, ["note.md"]);

	if (noteAgain.status !== 0) {
		console.error(
			"Expected a second check of note.md to pass:\n",
			noteAgain.stdout,
			noteAgain.stderr,
		);
		process.exit(1);
	}

	const yamlPath = join(sandbox, "sample.yaml");

	writeFileSync(yamlPath, "name: 'single'\n");

	const yamlWrite = runCheck(sandbox, ["sample.yaml"], ["--write"]);

	if (yamlWrite.status !== 0) {
		console.error(
			"Expected sample.yaml to format:\n",
			yamlWrite.stdout,
			yamlWrite.stderr,
		);
		process.exit(1);
	}

	const yaml = readFileSync(yamlPath, "utf8");

	if (!yaml.includes('name: "single"')) {
		console.error("Expected sample.yaml to use double quotes:\n", yaml);
		process.exit(1);
	}

	const yamlAgain = runCheck(sandbox, ["sample.yaml"]);

	if (yamlAgain.status !== 0) {
		console.error(
			"Expected a second check of sample.yaml to pass:\n",
			yamlAgain.stdout,
			yamlAgain.stderr,
		);
		process.exit(1);
	}

	const jsonPath = join(sandbox, "sample.json");

	writeFileSync(
		jsonPath,
		'{\n\t"name": "sample",\n\t"keywords": [\n\t\t"one",\n\t\t"two",\n\t\t"three",\n\t\t"four",\n\t\t"five",\n\t\t"six",\n\t\t"seven",\n\t\t"eight",\n\t\t"nine",\n\t\t"ten"\n\t]\n}\n',
	);

	const jsonWrite = runCheck(sandbox, ["sample.json"], ["--write"]);
	const json = readFileSync(jsonPath, "utf8");

	if (jsonWrite.status !== 0 || /,\s*[\]}]/.test(json)) {
		console.error(
			"Expected sample.json to format without trailing commas:\n",
			json,
			jsonWrite.stdout,
			jsonWrite.stderr,
		);
		process.exit(1);
	}

	const unfixable = [
		"invalid-console.ts",
		"invalid-non-null-assertion.ts",
		"invalid-unused-parameter.ts",
		"invalid-unused-variable.ts",
		"invalid-exhaustive-dependencies.tsx",
		"invalid-skipped-test.test.ts",
		"invalid-focused-test.test.ts",
		"invalid-log-only-catch.ts",
		"invalid-private-modifier.ts",
		"invalid-accidental-bitwise.ts",
		"invalid-array-delete.ts",
		"invalid-xor-exponentiation.ts",
		"invalid-access-key.tsx",
		"invalid-aria-hidden-on-focusable.tsx",
		"invalid-autofocus.tsx",
		"invalid-distracting-element.tsx",
		"invalid-interactive-to-noninteractive-role.tsx",
		"invalid-noninteractive-to-interactive-role.tsx",
		"invalid-noninteractive-tabindex.tsx",
		"invalid-positive-tabindex.tsx",
		"invalid-anchor-content.tsx",
		"invalid-aria-props.tsx",
		"invalid-aria-role.tsx",
		"invalid-important-style.css",
		"invalid-const-assign.ts",
		"invalid-constant-clamp.ts",
		"invalid-builtin-instantiation.ts",
		"invalid-string-case-mismatch.ts",
		"invalid-switch-declaration.ts",
		"invalid-unused-private-member.ts",
		"invalid-void-element-children.tsx",
		"invalid-exhaustive-dependencies-hook.ts",
		"invalid-graphql-named-operation.graphql",
		"invalid-is-nan.ts",
		"invalid-react-async-server-function.ts",
		"invalid-valid-typeof.ts",
		"invalid-misused-promise.ts",
		"invalid-approximative-constant.ts",
		"invalid-comment-text.tsx",
		"invalid-double-equals.ts",
		"invalid-global-is-finite.ts",
		"invalid-global-is-nan.ts",
		"invalid-misrefactored-shorthand.ts",
		"invalid-sparse-array.ts",
		"invalid-ts-ignore.ts",
		"invalid-collection-brackets.ts",
		"invalid-var.ts",
		"invalid-is-array.ts",
		"invalid-floating-promise.ts",
		"invalid-parse-int-radix.ts",
		"invalid-await-in-promise-methods.ts",
		"invalid-boolean-sort-comparator.ts",
		"invalid-missing-throw.ts",
		"invalid-non-exhaustive-switch.ts",
		"invalid-throw-new-error.ts",
		"invalid-unused-import.ts",
		"invalid-useless-ternary.ts",
		"invalid-inner-text.ts",
	];

	for (const name of unfixable) {
		copyFileSync(join(testsRoot, "fixtures", name), join(sandbox, name));
	}

	runCheck(sandbox, unfixable, ["--write", "--unsafe"]);

	for (const name of unfixable) {
		const written = readFileSync(join(sandbox, name), "utf8");

		if (written !== readFileSync(join(testsRoot, "fixtures", name), "utf8")) {
			console.error(
				`Expected --write --unsafe to leave ${name} as written:\n`,
				written,
			);
			process.exit(1);
		}
	}

	const consumer = join(sandbox, "consumer");

	mkdirSync(join(consumer, ".claude"), { recursive: true });
	copyFileSync(join(packageRoot, "biome.json"), join(sandbox, "shared.json"));
	writeFileSync(
		join(consumer, "biome.json"),
		'{\n\t"extends": ["../shared.json"],\n\t"files": {\n\t\t"includes": ["**", "!**/dist"]\n\t}\n}\n',
	);
	writeFileSync(
		join(consumer, ".claude", "settings.local.json"),
		'{\n  "permissions": {\n    "allow": [\n      "Bash(ls)"\n    ]\n  }\n}\n',
	);

	const local = runCheck(consumer, ["."]);

	if (local.status !== 0) {
		console.error(
			"Expected .claude/settings.local.json to be skipped even when the consumer sets its own files.includes:\n",
			local.stdout,
			local.stderr,
		);
		process.exit(1);
	}

	const withTestRunner = join(sandbox, "with-test-runner");

	mkdirSync(withTestRunner);
	writeFileSync(
		join(withTestRunner, "biome.json"),
		'{\n\t"extends": ["../shared.json"]\n}\n',
	);
	writeFileSync(
		join(withTestRunner, "package.json"),
		'{\n\t"devDependencies": {\n\t\t"vitest": "^3.0.0"\n\t}\n}\n',
	);
	copyFileSync(
		join(testsRoot, "fixtures", "valid-fit-function.ts"),
		join(withTestRunner, "fit.ts"),
	);
	assertValid(
		withTestRunner,
		["fit.ts"],
		"test rules stay in test files when a test runner is a dependency",
	);

	const installed = join(sandbox, "node_modules", "@nesvet", "biome-config");
	const { files } = JSON.parse(
		readFileSync(join(packageRoot, "package.json"), "utf8"),
	) as { files: string[] };

	for (const entry of ["package.json", ...files]) {
		cpSync(join(packageRoot, entry), join(installed, entry), {
			recursive: true,
		});
	}

	const source =
		'import { readFile } from "fs/promises";\n\nexport function load(path: string) {\n\tconst file_path = path;\n\tnew Buffer(1);\n\treturn readFile(file_path, "utf8");\n}\n';

	const byNameConsumers = [
		{ specifier: "@nesvet/biome-config", diagnostics: ["useNamingConvention"] },
		{
			specifier: "@nesvet/biome-config/bun",
			diagnostics: [
				"useNamingConvention",
				"useNodejsImportProtocol",
				"noBufferConstructor",
			],
		},
		{
			specifier: "@nesvet/biome-config/node",
			diagnostics: [
				"useNamingConvention",
				"useNodejsImportProtocol",
				"noBufferConstructor",
			],
		},
	];

	for (const { specifier, diagnostics } of byNameConsumers) {
		const byName = join(sandbox, specifier.replaceAll("/", "-"));

		mkdirSync(byName);
		writeFileSync(
			join(byName, "biome.json"),
			`{\n\t"extends": ["${specifier}"]\n}\n`,
		);
		writeFileSync(join(byName, "load.ts"), source);
		assertInvalidCases(
			byName,
			diagnostics.map((diagnostic) => ({ path: "load.ts", diagnostic })),
			`extends ${specifier}`,
		);

		for (const [fixture, message, expected] of [
			["invalid-log-only-catch.ts", pluginMessages.logOnlyCatch, 5],
			["invalid-private-modifier.ts", pluginMessages.privateModifier, 7],
		] as const) {
			copyFileSync(join(testsRoot, "fixtures", fixture), join(byName, fixture));
			assertPluginFindings(
				byName,
				fixture,
				message,
				expected,
				`plugins shipped with ${specifier}`,
			);
		}
	}
} finally {
	rmSync(sandbox, { recursive: true, force: true });
}

console.info("Fixture verification passed.");
