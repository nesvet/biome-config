# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- Point `$schema` in `biome.json` and `presets/node.json` at `configuration_schema.json` from the installed `@biomejs/biome`. Biome compares the version in a `biomejs.dev` schema URL with its own, so every consumer on a Biome other than `2.6.4` saw a "schema version does not match" notice for a file in `node_modules` they cannot migrate.
- **Breaking:** require `@biomejs/biome` `~2.6.8`. `2.6.8` is the first release that knows every nursery rule named here; `2.6.7` fails with “unknown key `noLateCurrentTargetAccess`”. The range stops before `2.7`: Biome promotes nursery rules in minor releases, a config that names a promoted rule does not load (`2.0.5` fails on `2.6` with “unknown key `noLoopFunc`”), and `^` let that happen.
- **Breaking:** turn `noUndeclaredVariables` on at error. `javascript.globals: ["Bun"]` did nothing without it, and a typo in a `.js` file that `tsc` never reads went unnoticed.
- **Breaking:** turn on the `react` domain's recommended rules in `*.jsx` and `*.tsx`, in place of `noChildrenProp` and `useJsxKeyInIterable` alone. A project without `react` in `package.json` now gets `useHookAtTopLevel`, `noArrayIndexKey`, `noRenderReturnValue`, `noDangerouslySetInnerHtml`, and the rest of the domain, as the README promised. Biome already turned them on in a project with `react`. `useExhaustiveDependencies` stays at warn.
- **Breaking:** turn on nursery rules at error that catch code which throws at runtime, does nothing, or always gives the same answer: `noMissingThrow`, `noObjectLiteralComparison`, `noUninvokedArrayCallback`, `useGlobalRegexInReplaceAll`, `useGlobalRegexInMatchAll`, `noInvalidFetchOptions`, `noInvalidRemoveEventListener`, `noAwaitInPromiseMethods`, `noAsyncPromiseFinally`, `noReturnInFinally`, `noBooleanSortComparator`, `noErasingOperation`, `noNumberArgumentOutOfRange`, `useValidCharacterComparison`, `noLateEventControl`, `noLateCurrentTargetAccess`, `noConstantComparisons`, `noRedundantTypeConstituents`, `useExhaustiveSwitchCases`, and YAML `noDuplicateMapKeys`. Biome leaves nursery rules off until a config names them, `recommended` ones included, and `types: "all"` does not turn on `useExhaustiveSwitchCases`.
- Turn `noUnnecessaryConditions` off. The `types` domain turns it on, and since Biome `2.6.8` it reports every case of a `switch` over `Exclude<keyof …>` as unreachable and calls a field checked again after an `await` always truthy. The rest of the `types` domain stays on.
- Drop settings that only repeated `recommended` or a Biome default, and the CSS `noUnknownProperty` in the JSX override. Lint and format results do not change.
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

[Unreleased]: https://github.com/nesvet/biome-config/compare/3.0.2...HEAD
[3.0.2]: https://github.com/nesvet/biome-config/compare/3.0.1...3.0.2
[3.0.1]: https://github.com/nesvet/biome-config/compare/3.0.0...3.0.1
[3.0.0]: https://github.com/nesvet/biome-config/compare/2.0.5...3.0.0
[2.0.5]: https://github.com/nesvet/biome-config/compare/2.0.0...2.0.5
[2.0.0]: https://github.com/nesvet/biome-config/compare/1.0.0...2.0.0
[1.0.0]: https://github.com/nesvet/biome-config/releases/tag/1.0.0
