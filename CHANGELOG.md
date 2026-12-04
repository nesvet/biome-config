# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [4.2.0] - 2026-12-05

### Added

- Export `@nesvet/biome-config/bun` as an alias for the Node preset.

### Changed

- **Breaking:** report bracket access on collections, conflicting or empty re-exports, and duplicate type constituents. Disable `useLiteralKeys` so unsafe writes preserve collection bracket access findings.
- **Breaking:** make explicit `any` and `@ts-ignore` errors. Keep `@ts-ignore` visible during autofix. Both server presets reject the deprecated `Buffer` constructor.

## [4.1.0] - 2026-12-04

`4.0.0` is deprecated: its README promised that fixes which change behaviour were off, and several were still on. Some entries below are breaking for a project already on `4.0.0`; they ship in a minor release because `4.0.0` was out for a few hours and is superseded by this one.

### Changed

- Return `useLiteralKeys` and `useIndexOf` to Biome's recommended `info` level, and turn `useSelfClosingElements` off, which is Biome's default for it. They enforce taste, not correctness, and at `error` they failed runs on code that works. `info` diagnostics never fail a run.
- Turn `useTemplate`, `useOptionalChain`, `useMathMinMax` and `noThisInStatic` off. They enforce taste, and their unsafe fixes can change results: `+` and a template literal convert an object differently, `a && a.b` returns `0` or `""` where `a?.b` returns `undefined`, `Math.min` returns `NaN` where the ternary did not, and `this` in a static method is the subclass where the class name is not. `useTemplate` was at `error` in 4.0.0; the other three were at Biome's `warn`.
- Allow CONSTANT_CASE on a `const` at any scope, not only at module level, as Biome's `useNamingConvention` docs show with a `const` selector and no `scope`. `const MAX_RETRIES = 3` inside a function no longer fails. A `let` is still camelCase only.
- **Breaking:** `fix: "none"` on every enabled rule whose fix could change what the code does or hide the finding. In 4.0.0 `--write --unsafe` still turned `job();` into `await job();`, `parseInt("0x1F")` into `parseInt("0x1F", 10)`, `new Error()` into `throw new Error()`, a missing `case` into one that throws “TODO”, `==` into `===`, `var` into `const`, and deleted unused imports, private members, `autoFocus` and unknown `aria-*` attributes. The rules: `noAwaitInPromiseMethods`, `noBooleanSortComparator`, `noFloatingPromises`, `noMissingThrow`, `noMisusedPromises`, `useExhaustiveSwitchCases`, `useParseIntRadix`, `noUnusedImports`, `noUnusedPrivateClassMembers`, `noConstAssign`, `noConstantMathMinMaxClamp`, `noInvalidBuiltinInstantiation`, `noStringCaseMismatch`, `noVoidElementsWithChildren`, `useGraphqlNamedOperations`, `useIsNan`, `useReactAsyncServerFunction`, `useValidTypeof`, `noUselessTernary`, `noImportantStyles`, `useDomNodeTextContent`, `useThrowNewError`, `noApproximativeNumericConstant`, `noCommentText`, `noDoubleEquals`, `noGlobalIsFinite`, `noGlobalIsNan`, `noMisrefactoredShorthandAssign`, `noSparseArray`, `noUnsafeNegation`, `noVar`, `useIsArray`, and the a11y rules `noAccessKey`, `noAriaHiddenOnFocusable`, `noAutofocus`, `noDistractingElements`, `noInteractiveElementToNoninteractiveRole`, `noNoninteractiveElementToInteractiveRole`, `noNoninteractiveTabindex`, `noPositiveTabindex`, `useAnchorContent`, `useValidAriaProps` and `useValidAriaRole`. `noSwitchDeclarations` is among them although Biome calls its fix safe: wrapping a `case` in a block hides a function declared there from the next `case`. Rules Biome keeps at `warn` and that this config now names are at `error`, so they fail a run without `--error-on-warnings` too. Biome's config has no `fix` setting for `noDuplicateObjectKeys` and `useAriaActivedescendantWithTabindex`.
- **Breaking:** `useExhaustiveDependencies` with `fix: "none"` runs in every file, not only `*.jsx` and `*.tsx`. With `react` in `package.json` the React domain already ran it in a hook such as `useTitle.ts`, and there `--write --unsafe` still rewrote the dependency array.
- Run `noUndeclaredVariables` only in `*.js`, `*.jsx`, `*.mjs` and `*.cjs`. In TypeScript it reported a name declared with `declare const` in a `.d.ts`, which `tsc` already checks with the full program.
- **Breaking:** require `@biomejs/biome` `~2.6.10`. `noDuplicateIfBranches` first ships in `2.6.10` and `noArrayDelete` in `2.6.9`; an older Biome fails on the unknown key.
- **Breaking:** turn on nursery rules at error that catch code which compares, stringifies or deletes something other than the author meant: `noChainedComparison` (`a < b < c`), `noMismatchedMapKey` (`has("user")` then `get("users")`), `noDuplicateIfBranches`, `noXorAsExponentiation` (`2 ^ 10`), `noAccidentalBitwiseOperators` (`obj & obj.prop`, `options | {}`), and, with type information, `noBaseToString` (`"[object Object]"`) and `noArrayDelete` (`delete array[0]`). The fixes of `noXorAsExponentiation`, `noAccidentalBitwiseOperators` and `noArrayDelete` are off.

## [4.0.0] - 2026-12-04

### Changed

- Point `$schema` in `biome.json` and `presets/node.json` at `configuration_schema.json` from the installed `@biomejs/biome`. Biome compares the version in a `biomejs.dev` schema URL with its own, so every consumer on a Biome other than `2.6.4` saw a "schema version does not match" notice for a file in `node_modules` they cannot migrate.
- **Breaking:** require `@biomejs/biome` `~2.6.8`. `2.6.8` is the first release that knows every nursery rule named here; `2.6.7` fails with “unknown key `noLateCurrentTargetAccess`”. The range stops before `2.7`: Biome promotes nursery rules in minor releases, a config that names a promoted rule does not load (`2.0.5` fails on `2.6` with “unknown key `noLoopFunc`”), and `^` let that happen.
- **Breaking:** turn `noUndeclaredVariables` on at error. `javascript.globals: ["Bun"]` did nothing without it, and a typo in a `.js` file that `tsc` never reads went unnoticed.
- **Breaking:** turn on the `react` domain's recommended rules in `*.jsx` and `*.tsx`, in place of `noChildrenProp` and `useJsxKeyInIterable` alone. A project without `react` in `package.json` now gets `useHookAtTopLevel`, `noArrayIndexKey`, `noRenderReturnValue`, `noDangerouslySetInnerHtml`, and the rest of the domain, as the README promised. Biome already turned them on in a project with `react`.
- **Breaking:** turn on nursery rules at error that catch code which throws at runtime, does nothing, or always gives the same answer: `noMissingThrow`, `noObjectLiteralComparison`, `noUninvokedArrayCallback`, `useGlobalRegexInReplaceAll`, `useGlobalRegexInMatchAll`, `noInvalidFetchOptions`, `noInvalidRemoveEventListener`, `noAwaitInPromiseMethods`, `noAsyncPromiseFinally`, `noReturnInFinally`, `noBooleanSortComparator`, `noErasingOperation`, `noNumberArgumentOutOfRange`, `useValidCharacterComparison`, `noLateEventControl`, `noLateCurrentTargetAccess`, `noConstantComparisons`, `noRedundantTypeConstituents`, `useExhaustiveSwitchCases`, and YAML `noDuplicateMapKeys`. Biome leaves nursery rules off until a config names them, `recommended` ones included, and `types: "all"` does not turn on `useExhaustiveSwitchCases`.
- Turn `noUnnecessaryConditions` off. The `types` domain turns it on, and since Biome `2.6.8` it reports every case of a `switch` over `Exclude<keyof …>` as unreachable and calls a field checked again after an `await` always truthy. The rest of the `types` domain stays on.
- Drop settings that only repeated `recommended` or a Biome default, and the CSS `noUnknownProperty` in the JSX override. Lint and format results do not change.
- **Breaking:** every rule the config sets is `error` or `off`. Raised to error: `useArrayLiterals`, `useErrorCause`, `noDefaultExport`, `noLoopFunc`, `noConsole`, `noEvolvingTypes`, `noNonNullAssertion`, `useExhaustiveDependencies`, `useSelfClosingElements`, and the Markdown rules `useConsistentHeadingLevel`, `useSingleTopLevelHeading` and `useFencedCodeLanguage`. The JSX override no longer lowers `useKeyWithClickEvents` and `useValidAnchor`, so they are at their recommended error. The recommended info rules `useParseIntRadix`, `noUselessCatch`, `noUselessConstructor`, `noUselessSwitchCase`, `noUselessTernary`, `noUselessFragments`, `noFlatMapIdentity`, `useIndexOf`, `useLiteralKeys`, `useTemplate` and `noUselessStringRaw` are errors too.
- **Breaking:** turn on at error `noEmptyBlockStatements`, `useErrorMessage`, `noUnusedInstantiation`, `noImportCycles`, and the nursery rules `noUselessAssignment`, `usePromiseRejectErrors`, `noSelfImport` and `noUselessTypeAssertion`. A block that is empty on purpose needs a comment inside it. The `project` domain stays off; the `types` domain already scans the project, so the cycle check adds no measurable time.
- **Breaking:** run test rules only in test files: `*.test.*`, `*.spec.*`, `*_test.*`, `*_spec.*` and `__tests__/**`, which bun:test, Vitest, Jest and Playwright pick up by default. The `test` domain is `none` elsewhere and `recommended` there, plus `noSkippedTests`: `noFocusedTests`, `noSkippedTests`, `noExportsInTest`, `noDuplicateTestHooks` and `noIdenticalTestTitle`, all at error. A product function named `fit` is no longer a focused test, even when a test runner in `package.json` turns the domain on for the whole project.
- **Breaking:** turn on nursery `useCatchErrorName` at error with its default options. Name a caught error `error`, a name that ends in `Error`, `error_`, or `_` when unused.
- **Breaking:** ship two GritQL plugins, loaded through `extends` with `resolutionKind: "config"`. `no-log-only-catch` reports a `.catch()` whose handler only logs; `no-private-modifier` reports the TypeScript `private` modifier on class members and constructor parameter properties, but not on a constructor. Both are errors without a fix.
- **Breaking:** `fix: "none"` on `noConsole`, `noUnusedVariables`, `noUnusedFunctionParameters`, `noNonNullAssertion`, `useExhaustiveDependencies`, `noSkippedTests` and `noFocusedTests`. `--write --unsafe` no longer deletes `console` calls, prefixes unused names with `_`, turns `!` into `?.`, edits hook dependency arrays, removes `.skip` or `.only`, or rewrites a local function called `fit()` into `it()`.
- **Breaking:** drop `useBlockStatements`, `useAwait` and `noForEach`, and turn `useArraySortCompare` off (the `types` domain turned it on). Braceless `if`, `async` without `await`, `forEach` and `sort()` without a comparator pass.
- **Breaking:** `useNamingConvention` no longer checks object literal and type property names. Any case passes there, including snake_case and PascalCase.
- **Breaking:** drop `sortBareImports`. Side-effect imports stay where they are, as in Biome's default; sorting them changed the order in which setup code runs.
- **Breaking:** the formatter uses Biome's defaults. Lines wrap at 80 instead of 320, multiline lists and calls get trailing commas, and a single arrow parameter gets parentheses. Run `biome format --write` once after upgrading.
- Consumers should run Biome with `--error-on-warnings`: recommended rules that Biome keeps at warn, such as `useMathMinMax`, and unused suppressions do not fail a run without it.
- Dev: `@biomejs/biome` `^2.6.10`. CI and publish pin Bun `1.4.5`.

## [3.0.2] - 2026-11-21

### Changed

- Skip `.claude/settings.local.json`. Claude Code writes it per machine and hides it through the global git ignore, which Biome does not read, so `biome check` failed on a file the repository never tracks. An override, unlike `files.includes`, survives a consumer that sets its own `files.includes`.

## [3.0.1] - 2026-10-31

### Changed

- Turn `noDefaultExport` off for `*.d.ts`. `export default` inside `declare module "*.css"` is the CSS module ambient form, and the `*.config.*` exception does not cover it.

## [3.0.0] - 2026-10-31

### Changed

- **Breaking:** require `@biomejs/biome` `^2.6.4`.
- Move `noLoopFunc` to `suspicious`. `recommended` now covers `useMathMinMax` and `useDomNodeTextContent`.
- **Breaking:** format and lint Markdown and YAML. GFM and YAML frontmatter stay on. `proseWrap` is `preserve`. Fenced code is formatted and not linted. YAML `quoteStyle` is `double`. `useConsistentHeadingLevel`, `useFencedCodeLanguage`, and `useSingleTopLevelHeading` are warn.
- CI and publish pin Bun `1.4.4`.

## [2.0.5] - 2026-09-21

### Changed

- Turn `noDefaultExport` off for `*.config.{ts,js,mjs,cjs,mts,cts}` so tool configs can use a default export without a local override. Formatter still runs on those files.
- Allow CONSTANT_CASE on object and type properties so POSIX env keys (`DATABASE_URL`) lint without a local override.
- Allow PascalCase on `const` (`const Button = …`). `let` stays camelCase.
- Apply the global `const` convention first so CONSTANT_CASE module constants are not shadowed by the `variable` selector.
- Make the optional underscore prefix non-capturing so `formats` apply to the identifier, not the prefix.
- Allow a leading `_` on object and type properties so `_id` matches camelCase after the prefix. Custom `formats` without `match` were checking the whole name, including the underscore.
- Treat a leading `$` like `_` in naming `match` groups, so `$name` / `$in` are checked as `name` / `in`. Biome already allows `$` and `_` prefixes; the custom conventions were stripping only underscores.
- Dev: `@biomejs/biome` `^2.5.14`. CI pins Bun `1.4.2`.

## [2.0.0] - 2026-08-20

### Changed

- **Breaking:** require `@biomejs/biome` `^2.5.0`. `linter.rules.recommended` is now `preset: "recommended"`.
- **Breaking:** enable the `types` domain (`all`) and raise `noFloatingPromises`, `noMisusedPromises`, and `useAwaitThenable` to error.
- **Breaking:** enforce `type` over `interface`; raise `useImportType`, `useExportType`, and `noCommonJs` to error.
- `javascript.globals` includes `Bun`.
- Turn `useNodejsImportProtocol` off in the base export; the `node` preset still sets it to error.
- Sort imports without blank lines between groups. Style imports (`:STYLE:`) go last. Side-effect imports are sorted.
- **Breaking:** set `javascript.formatter.trailingCommas` to `"none"`. JSON formatter trailing commas stay `"none"`.
- **Breaking:** enable `useThrowNewError`, `noUnassignedVariables`, and CSS `noInvalidPropertyInitValue`.
- Enable `useErrorCause` and `noEvolvingTypes` at warn.
- Enable nursery `useMathMinMax`, `useDomNodeTextContent`, and `noLoopFunc` at warn.
- Dev: `packageManager` is `bun@1.4.0`.

## [1.0.0] - 2026-06-05

### Added

- Initial release.

[Unreleased]: https://github.com/nesvet/biome-config/compare/4.2.0...HEAD
[4.2.0]: https://github.com/nesvet/biome-config/compare/4.1.0...4.2.0
[4.1.0]: https://github.com/nesvet/biome-config/compare/4.0.0...4.1.0
[4.0.0]: https://github.com/nesvet/biome-config/compare/3.0.2...4.0.0
[3.0.2]: https://github.com/nesvet/biome-config/compare/3.0.1...3.0.2
[3.0.1]: https://github.com/nesvet/biome-config/compare/3.0.0...3.0.1
[3.0.0]: https://github.com/nesvet/biome-config/compare/2.0.5...3.0.0
[2.0.5]: https://github.com/nesvet/biome-config/compare/2.0.0...2.0.5
[2.0.0]: https://github.com/nesvet/biome-config/compare/1.0.0...2.0.0
[1.0.0]: https://github.com/nesvet/biome-config/releases/tag/1.0.0
