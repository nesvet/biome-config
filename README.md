# @nesvet/biome-config

A shared [Biome](https://biomejs.dev/) config for code written and read by LLM agents. Catch runtime mistakes, dead code, and inconsistent conventions before an agent hands off a change.

```sh
bun add -d @nesvet/biome-config @biomejs/biome
```

```json
{
	"$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
	"extends": ["@nesvet/biome-config"]
}
```

Extend `@nesvet/biome-config/node` for Node or `@nesvet/biome-config/bun` for Bun. Both names currently load the same preset. It requires the `node:` prefix on built-in Node imports and rejects the deprecated `Buffer` constructor.

```json
{
	"extends": ["@nesvet/biome-config/bun"]
}
```

In a monorepo, extend the preset in the root `biome.json`. A package that needs its own Biome config can inherit the root:

```json
{
	"extends": "//"
}
```

Requires `@biomejs/biome` `~2.6.10` (at least 2.6.10 and below 2.7.0). Biome can move experimental rules to a different group, so check this package’s peer dependency before upgrading Biome.

## Run it in CI

```sh
bunx --no-install biome ci --error-on-warnings .
```

`biome ci` checks formatting, import order, and lint rules without writing files. `--error-on-warnings` also fails CI on warnings from inherited rules and on unused suppressions. Run your TypeScript type check and tests in CI as well.

## What it checks

- **Runtime mistakes.** Unhandled or misused promises, incomplete `switch` statements, bracket access on `Map` or `Set`, and `new Error()` without `throw`. Type-aware rules scan project files and dependencies.
- **Dead code.** Unused imports, variables, parameters, private members, expressions, and assignments. Empty blocks need a comment.
- **Conventions.** Named exports, ES modules, `type` aliases, and explicit type imports and exports. Explicit `any`, `@ts-ignore`, and non-null assertions are errors. Comparisons use `===` and `!==`, with an exception for loose comparisons against `null`. `console` is limited to `info`, `warn`, `error`, `group`, and `groupEnd`.
- **Module structure.** Import cycles, conflicting exports, and re-exports that export nothing.
- **React and accessibility.** In `.jsx` and `.tsx` files the `react` domain's recommended rules run even when `react` is not in `package.json`. Biome's accessibility rules run through `recommended`, and the config raises a number of them to `error`.
- **Other file types.** JSON, YAML and Markdown are linted as well as formatted. Duplicate YAML map keys are errors, and Markdown allows at most one top-level heading, expects consecutive heading levels and requires a language on every fenced block.

See the [base config](biome.json) and [server preset](presets/node.json) for exact settings.

### Naming

A `const` may be camelCase, PascalCase or CONSTANT_CASE at any scope. A `let` is camelCase. Functions are camelCase or PascalCase, and types, classes, interfaces and enums are PascalCase. A leading `_` or `$` is ignored when the case is checked. Object literal and type property names are not checked, because they usually mirror an external API, a database or environment variables.

Catch bindings may use `error`, a name ending in `Error` or `_error`, or `error` followed by underscores. An unused binding may be named `_`.

### Imports

Imports are sorted in these groups, with no blank line between them: `bun:` and `node:`, packages, aliases, relative paths, styles. A side-effect import such as `import "./setup.ts"` stays where it is, because moving it can change the order in which setup code runs.

### Scripts and declaration files

In `.js`, `.jsx`, `.mjs` and `.cjs` files an undeclared name is an error, and `Bun` is a known global. Use `tsc` to catch undeclared names in TypeScript. It sees globals declared in `.d.ts` files. `*.config.*` and `*.d.ts` files may use a default export, because tool configs need it and `declare module "*.css"` is how CSS modules are typed. They are still formatted and linted.

`.claude/settings.local.json` is neither formatted nor linted. Claude Code writes it per machine and keeps it out of git.

### Tests

Test rules run only in test files: `*.test.*`, `*.spec.*`, `*_test.*`, `*_spec.*` and anything under `__tests__/`. There, `.only`, `.skip`, exports from a test file, duplicate hooks and duplicate test titles are errors. Elsewhere a function named `fit` is an ordinary function, even if a test runner is a dependency.

### Plugins

Two GritQL plugins are loaded by `extends`, with no setup. Both report at `error` and have no fix.

- `no-log-only-catch` flags `.catch(console.error)` and a `.catch()` whose handler is an arrow function with one `console` call. The promise then resolves to `undefined`, and the caller carries on as if the work succeeded. Drop the `.catch()`, or handle the error.
- `no-private-modifier` flags the TypeScript `private` modifier on class members and on constructor parameter properties. It is erased at compile time, so the member is still reachable at runtime. Use a `#name` member. A `private constructor` is allowed.

## Formatter

Biome's defaults, with no overrides. In Markdown, paragraphs keep the line breaks you wrote, and table columns are aligned. In YAML, quoted strings use double quotes. JavaScript inside Markdown fences is formatted but not linted.

## Rules and fixes

Every rule this config sets is `error` or `off`, never `warn` or `info`, because an agent treats a run that passes as done. Biome still reports rules such as `useIndexOf` at `info`, which never fails a run.

Selected rules use `fix: "none"` to leave the finding visible even during `biome check --write --unsafe`. For example, it does not add `await` to a floating Promise, add a radix to `parseInt`, add `throw` before `new Error()`, add a throwing `case` to a `switch`, replace `==` with `===`, or delete an unused import, a `console` call or an `.only`.

Biome's `fix` key does not exist for two rules the config enables through `recommended`, `noDuplicateObjectKeys` and `useAriaActivedescendantWithTabindex`. `--write --unsafe` still deletes the earlier duplicate key and adds `tabIndex`. Review that output.

## Override

Set a rule in your own `biome.json` to override a top-level setting. To change an inherited file-specific override, add a matching entry to your own `overrides` array. The last matching override takes precedence.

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

- `useAtomicUpdates` can flag an assignment like `realPath = await resolvePath(path)` even when `realPath` is local and its previous value is never read.
- `noUnsafeReturn` can report `any` when returning a narrowed value from a typed cache.
- `noConditionalExpect` flags assertions inside a guard even when the test first asserts that the guard condition is true.
- `noMisusedSpread` flags `[...text]`.
- `noPromiseExecutorReturn` flags `new Promise((resolve) => setTimeout(resolve, ms))`.
- `noUnmodifiedLoopCondition` flags a loop on a flag that a signal handler clears.
- `noSubtractionComparison` flags `end - start === 0` on two `Date` values.
- `noConfusingArraySplice` and `noDoubleComparison` also report code that works as written.
- `noUnnecessaryConditions` calls every case of an exhaustive `switch` over `Exclude<keyof Partial<Record<...>>, ...>` unreachable since Biome `2.6.8`, and calls a private field that is checked again after an `await` always truthy. The `types` domain turns it on, so it is switched off by name.

Style rules whose fixes can change behavior or hide a finding:

- `useLiteralKeys` can turn `map["name"]` into `map.name` during an unsafe write and hide the collection bracket access finding.
- `useTemplate`: `+` and a template literal convert an object differently.
- `useOptionalChain`: `a && a.b` is `0` or `""` where `a?.b` is `undefined`.
- `useMathMinMax`: `Math.min` returns `NaN` where the ternary did not.
- `noThisInStatic`: `this` in a static method is the subclass, and the class name is not.

`useArraySortCompare` is off by name too, because the `types` domain would turn it on.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT
