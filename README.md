# @nesvet/biome-config

[![CI](https://github.com/nesvet/biome-config/actions/workflows/ci.yaml/badge.svg)](https://github.com/nesvet/biome-config/actions/workflows/ci.yaml)
[![npm](https://img.shields.io/npm/v/@nesvet/biome-config)](https://www.npmjs.com/package/@nesvet/biome-config)

My [Biome](https://biomejs.dev/) config, tuned for code that LLM agents write and read. A rule this config turns on catches a defect, dead code or drift from a convention. Taste rules are off when their autofix could change behaviour (`useTemplate`, `useOptionalChain`, `useMathMinMax`, `noThisInStatic`); others, such as `useLiteralKeys` and `useIndexOf`, stay at Biome's `info` level, which never fails a run.

Every rule this config sets is `error` or `off`, never `warn` or `info`, because an agent treats a run that passes as done. When a rule fails a run and its autofix could change what the code does or hide the finding, the fix is disabled (`fix: "none"`): `--write --unsafe` no longer adds `await` to a floating Promise, `10` to `parseInt`, `throw` before `new Error()`, or a throwing `case` to a `switch`, and leaves the finding for the agent. Biome has no `fix` setting for `noDuplicateObjectKeys` and `useAriaActivedescendantWithTabindex`, so `--write --unsafe` still deletes a duplicate key and adds `tabIndex`. Biome's recommended `info` rules keep their fixes, and `--write --unsafe` applies them. The formatter uses Biome's defaults, which is close to what models write unprompted. `type` over `interface`.

Run Biome with `--error-on-warnings`. Some recommended rules stay at Biome's own `warn` level, and unused suppression comments are warnings too; without the flag they do not fail the run.

```sh
biome check --error-on-warnings .
```

Needs `@biomejs/biome` `~2.6.10`. Biome moves rules out of nursery in minor releases, and a config that names a moved rule stops loading, so each Biome minor gets its own config release.

Markdown and YAML are in the same check. GitHub Flavored Markdown stays, including a leading `---` frontmatter block. Ordinary YAML strings use double quotes. Fenced JavaScript is formatted like the rest of your code, and those snippets are not linted. Paragraphs stay on the lines you wrote. Table columns are aligned.

```sh
bun add -d @nesvet/biome-config @biomejs/biome
```

```json
{
	"$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
	"extends": ["@nesvet/biome-config/node"]
}
```

`/node` requires the `node:` import protocol. Drop `/node` if you don't want that.

In `.js`, `.jsx`, `.mjs` and `.cjs` files an undeclared name is an error, and `Bun` is a known global. TypeScript files leave that to `tsc`, which also sees globals declared in a `.d.ts`. Imports are grouped (bun/node, packages, aliases, paths, CSS) with no blank lines between groups; side-effect imports such as `import "./setup.ts"` stay where they are. Floating Promises are errors. CommonJS is an error. JSX files get React and a11y rules even if `react` is not in `package.json`.

Do not append `/biome.json` to `extends`.

Monorepo package:

```json
{
	"extends": "//"
}
```

Test rules run only in test files: `*.test.*`, `*.spec.*`, `*_test.*`, `*_spec.*` and anything under `__tests__/`, the defaults of bun:test, Vitest, Jest and Playwright. There `.only`, `.skip`, exports, duplicate hooks and duplicate test titles are errors. Elsewhere a function named `fit` is just a function, even when `vitest` or `jest` is a dependency.

A caught error is named `error`, a name ending in `Error`, `error_`, or `_` when unused.

Two GritQL plugins ship with the config and load through `extends` with no setup: a `.catch()` that only logs (`.catch(console.error)`, or an arrow whose body is one `console` call) and the TypeScript `private` modifier, including constructor parameter properties, are errors. Use `#name` instead of `private`. A `private constructor` passes. The plugins add about 2 ms to a run over 130 files.

Override anything in your own `biome.json`. Files matching `*.config.ts` / `*.config.js` (and `.mjs`, `.cjs`, `.mts`, `.cts`) and `*.d.ts` may use a default export: `noDefaultExport` is off there. Tool configs need it, and `declare module "*.css"` is how CSS modules are typed. Those files still format and lint. Object literal and type property names are not checked, since they often mirror an API or env keys. A `const` may be PascalCase or CONSTANT_CASE at any scope; a `let` may be neither. An empty block needs a comment inside it. `.claude/settings.local.json`, which Claude Code writes per machine and keeps out of git, is neither formatted nor linted.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT
