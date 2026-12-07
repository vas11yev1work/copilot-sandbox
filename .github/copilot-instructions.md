# Project

This is a TODO application built with Vue 3 and Vite, with tests using Vitest.

## Commands

- Install dependencies: `npm ci`
- Run tests: `npm test`
- Build for production: `npm run build`

## Guidelines

- Keep TODO list logic in `src/todo.js` and components in `src/components/`.
- Add a test for every change.
- Run `npm test` before completing work.
- Do not modify files in `.github/workflows/` unless explicitly asked.

## Agent hook

The `preToolUse` hook in `.github/hooks/policy.json` blocks recursive forced
removal, force pushes, and detected edits to `.github/workflows/`. It records
decisions without command contents in `.github/hooks/policy.log` (ignored by
Git). This is a best-effort guard, not a security boundary: shell commands
and paths can be expressed in ways the hook cannot inspect. Cloud logs are
ephemeral, and hook timeouts can fall back to normal permission handling.
The hook requires Bash and Node.js; no Windows PowerShell hook is configured.
