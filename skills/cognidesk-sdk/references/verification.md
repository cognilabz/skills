# Verification

Run the narrowest command that proves the change.

Assume an SDK user's app may not have Cognidesk source tests. Use the app's own
package scripts first, then fall back to TypeScript checks, small smoke scripts,
or public-docs-aligned examples.

## Choose The Check

| Change | Verification |
|--------|--------------|
| Agent, tool, Journey, runtime code | Targeted unit tests or package test command. |
| Type-level SDK API | Type check or existing compile tests. |
| Docs | MkDocs build, usually `corepack pnpm docs:build`. |
| Generated docs or catalogs | Run the generator first, then docs build. |
| React UI | Package tests plus browser check when a dev server is available. |
| HTTP/SSE | Handler tests or local smoke against conversation/message/events routes. |
| Voice | Voice package tests or configured local smoke; state skipped provider checks clearly. |
| Provider integration | Manifest tests, runtime/conformance tests, readiness and webhook tests. |
| Storage/migration | Adapter tests, sample data dry run, rollback-aware checks when applicable. |

## Common Repo Commands

Use the current app repository scripts when available:

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm check
corepack pnpm build
corepack pnpm docs:generate
corepack pnpm docs:build
corepack pnpm --filter <package-name> test
```

Use capped output for long commands:

```sh
zsh -o pipefail -c 'corepack pnpm --filter <package-name> test 2>&1 | head -c 12000'
```

For npm-only projects, common fallbacks are:

```sh
npm test -- --runInBand 2>&1 | head -c 12000
npm run typecheck 2>&1 | head -c 12000
npx tsc --noEmit 2>&1 | head -c 12000
```

## AI Behavior Needs Examples

For semantic behavior such as Journey activation, eligibility, relevance,
quality, or intent, add examples or fixtures. Cover:

- positive phrasing
- paraphrases
- negative near-matches
- ambiguity
- missing data
- policy or safety edge cases

Do not trust one happy-path conversation.

## Side Effects

For booking, cancellation, refund, write, handoff, outbound message, provider
mutation, deletion, auth, payment, or production-data behavior:

- verify confirmation
- verify idempotency or retry safety
- verify missing credentials fail closed
- verify errors become recoverable structured outcomes when possible
- state any check that could not run because credentials or external state are
  unavailable

## Completion Report

Report:

- what changed
- what command passed
- what could not be verified and why
- any remaining risk
