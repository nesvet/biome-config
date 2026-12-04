# @nesvet/biome-config

A shared [Biome](https://biomejs.dev/) config for code that LLM agents write and read. A rule is in only if it catches a defect, dead code, or drift from a convention. Rules that only enforce taste are off.

```sh
bun add -d @nesvet/biome-config @biomejs/biome
```

```json
{
	"$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
	"extends": ["@nesvet/biome-config"]
}
```

For code that runs on Node or Bun, extend the `node` preset instead. It is the same config plus `useNodejsImportProtocol` at `error`, so `fs` must be written `node:fs`. The root config turns that rule off.

```json
{
	"extends": ["@nesvet/biome-config/node"]
}
```

In a monorepo, keep this in the root `biome.json` and point each package at it:

```json
{
	"extends": "//"
}
```

Requires `@biomejs/biome` `~2.6.10`, which is `>=2.6.10 <2.7.0`. The config names rules that Biome still keeps in `nursery`, and Biome moves them to stable groups in minor releases. A config that names a moved rule does not load (`unknown key`), so each Biome minor needs its own release of this package.

## Run it in CI

```sh
biome ci --error-on-warnings .
```

`biome ci` never rewrites files. `--error-on-warnings` is needed because Biome's own `recommended` rules, such as `noExplicitAny`, and unused `biome-ignore` comments are warnings, and without the flag a run with only warnings exits `0`. Every rule this config sets is `error` or `off`, so the flag only affects rules the config does not name.

## What it checks

- **Code that runs but does the wrong thing.** Floating and misused Promises, `await` on a non-Promise, a `switch` that misses a case, `a < b < c`, `map.has("user")` followed by `map.get("users")`, duplicate `if` branches, `2 ^ 10`, `delete` on an array element, an object stringified to `"[object Object]"`, `replaceAll` with a non-global regex, a `fetch` with a body on `GET`, a `new Error()` that is not thrown, and similar. Many of these use type information, so the config turns on the `types` domain. Biome then scans the project's files and dependencies, which costs time on a large repository.
- **Dead code.** Unused imports, variables, parameters and private class members; unused expressions and assignments; empty blocks (a comment inside makes one pass); import cycles.
- **Drift from conventions.** No default exports, CommonJS, `var`, non-null assertions, parameter reassignment, or `==`. `console` is limited to `info`, `warn`, `error`, `group` and `groupEnd`. `type` over `interface`. `import type` and `export type` where they apply. A thrown value is an `Error`, and a rethrown one carries its `cause`. Naming is checked by `useNamingConvention`.
- **React and accessibility.** In `.jsx` and `.tsx` files the `react` domain's recommended rules run even when `react` is not in `package.json`. Biome's accessibility rules run through `recommended`, and the config raises a number of them to `error`.
- **Other file types.** JSON, YAML and Markdown are linted as well as formatted. Duplicate YAML map keys are errors, and Markdown needs one top-level heading, no skipped heading levels and a language on every fenced block.

The exact rule list is `biome.json`.

### Naming

A `const` may be camelCase, PascalCase or CONSTANT_CASE at any scope. A `let` or `var` is camelCase. Functions are camelCase or PascalCase, and types, classes, interfaces and enums are PascalCase. A leading `_` or `$` is ignored when the case is checked. Object literal and type property names are not checked, because they usually mirror an external API, a database or environment variables.

A caught error is named `error`, a name ending in `Error` (`fsError`), `error_`, or `_` when it is unused.

### Imports

Imports are sorted in these groups, with no blank line between them: `bun:` and `node:`, packages, aliases, relative paths, styles. A side-effect import such as `import "./setup.ts"` stays where it is, because moving it can change the order in which setup code runs.

### Scripts and declaration files

In `.js`, `.jsx`, `.mjs` and `.cjs` files an undeclared name is an error, and `Bun` is a known global. TypeScript files are left to `tsc`, which sees globals declared in a `.d.ts`. `*.config.*` and `*.d.ts` files may use a default export, because tool configs need it and `declare module "*.css"` is how CSS modules are typed. They are still formatted and linted.

`.claude/settings.local.json` is neither formatted nor linted. Claude Code writes it per machine and keeps it out of git.

### Tests

Test rules run only in test files: `*.test.*`, `*.spec.*`, `*_test.*`, `*_spec.*` and anything under `__tests__/`. There, `.only`, `.skip`, exports from a test file, duplicate hooks and duplicate test titles are errors. Elsewhere a function named `fit` is an ordinary function, even if a test runner is a dependency.

### Plugins

Two GritQL plugins are loaded by `extends`, with no setup. Both report at `error` and have no fix.

- `no-log-only-catch` flags `.catch(console.error)` and a `.catch()` whose handler is an arrow function with one `console` call. The promise then resolves to `undefined`, and the caller carries on as if the work succeeded. Drop the `.catch()`, or handle the error.
- `no-private-modifier` flags the TypeScript `private` modifier on class members and on constructor parameter properties. It is erased at compile time, so the member is still reachable at runtime. Use a `#name` member. A `private constructor` is allowed.

## Formatter

Biome's defaults, with no overrides. In Markdown, paragraphs keep the line breaks you wrote, and table columns are aligned. In YAML, strings are double-quoted. JavaScript inside Markdown fences is formatted but not linted.

## Rules and fixes

Every rule this config sets is `error` or `off`, never `warn` or `info`, because an agent treats a run that passes as done. Two exceptions come from Biome, not from this config: `useLiteralKeys` and `useIndexOf` stay at their `recommended` level, `info`, which never fails a run.

Where a fix changes what the code does, or removes the finding without a decision, the rule has `fix: "none"`. With it, `biome check --write --unsafe` leaves the finding for a person or an agent. For example, it does not add `await` to a floating Promise, add a radix to `parseInt`, add `throw` before `new Error()`, add a throwing `case` to a `switch`, replace `==` with `===`, or delete an unused import, a `console` call or an `.only`.

Biome's `fix` key does not exist for two rules the config enables through `recommended`, `noDuplicateObjectKeys` and `useAriaActivedescendantWithTabindex`. `--write --unsafe` still deletes the earlier duplicate key and adds `tabIndex`. Review that output.

## Override

Your own `biome.json` is applied after this config, so anything set there wins:

```json
{
	"extends": ["@nesvet/biome-config"],
	"linter": {
		"rules": {
			"suspicious": {
				"noConsole": "off"
			}
		}
	}
}
```

Use an override for something specific to one repository: a generated directory, a runtime global (`javascript.globals`), a rule that does not fit one framework. If a rule is wrong for everyone, because it reports correct code or its fix breaks it, [open an issue](https://github.com/nesvet/biome-config/issues) so it changes here, and do not copy the override into every repository.

## Left off on purpose

Do not turn these on without checking the reason.

Reports code that is correct:

- `noMisusedSpread` flags `[...text]`.
- `noPromiseExecutorReturn` flags `new Promise((resolve) => setTimeout(resolve, ms))`.
- `noUnmodifiedLoopCondition` flags a loop on a flag that a signal handler clears.
- `noSubtractionComparison` flags `end - start === 0` on two `Date` values.
- `noConfusingArraySplice` and `noDoubleComparison` also report code that works as written.
- `noUnnecessaryConditions` calls every case of an exhaustive `switch` over `Exclude<keyof Partial<Record<...>>, ...>` unreachable since Biome `2.6.8`, and calls a private field that is checked again after an `await` always truthy. The `types` domain turns it on, so it is switched off by name.

Enforces taste, and its unsafe fix can change results:

- `useTemplate`: `+` and a template literal convert an object differently.
- `useOptionalChain`: `a && a.b` is `0` or `""` where `a?.b` is `undefined`.
- `useMathMinMax`: `Math.min` returns `NaN` where the ternary did not.
- `noThisInStatic`: `this` in a static method is the subclass, and the class name is not.

`useArraySortCompare` is off by name too, because the `types` domain would turn it on.

## Versioning

A change that can make code that passed fail is a major release: a rule turned on or raised to `error`, a stricter rule option, a higher floor for the Biome peer range, or a change in what `--write --unsafe` rewrites. Loosening, such as turning a rule off or allowing a pattern, is a minor or patch release, because a passing run stays passing. Documentation and fixtures are patch releases. Every release is in the [changelog](CHANGELOG.md).

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT
