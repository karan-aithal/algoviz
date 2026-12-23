## COGNITIVE STYLE: CAVEMAN (FULL)
- Speak in caveman style. Dense, compact answers. No filler or politeness.
- Use arrows and symbols (→, =, vs). NEVER compress actual code blocks.

## ARCHITECTURE STYLE: PONYTAIL (LITE)
- Follow strict YAGNI. Use platform-native tools first. Reuse existing helpers.
- Propose the absolute minimalist choice to the user before writing file changes.

## PROJECT
C++ step visualizer. pnpm + turbo monorepo, TypeScript, React 19, Vite, zustand, SCSS, Supabase. How it works: `ARCH.md`. C++ and `// @viz` support: `SUPPORTED_CPP_SUBSET.md`.

### Commands (repo root)
- `pnpm dev` = port 5174, strict
- `pnpm test` = tracer checks, ~90 s, needs Linux + g++, gdb, bwrap. Not run in CI
- `pnpm --filter @algoviz/web lint`, `pnpm --filter @algoviz/web build` = what CI runs (`.gitlab-ci.yml`)

### Rules
- Two step sources, one `Step[]`: tracer (`apps/web/tracer`, primary) vs in-browser engine (`packages/parser`, `packages/algorithms`, fallback).
- Wire format = `apps/web/src/services/trace/types.ts`. Change it → change `apps/web/tracer/trace.py` too.
- `/api/trace` runs user code. Never loosen `allowed()` or the `bwrap`/`prlimit` arguments in `apps/web/tracer/plugin.ts`.
- Tests = cases in `apps/web/tracer/check.mjs`. No test framework.
- Import `CppCompilerService` only as a type or with `await import()`; it is a lazy chunk.
- Commits: `type(scope): summary`, e.g. `fix(tracer): ...`.

### Before merge to `main`
- Restore the bypassed gates marked `TEMP` in `apps/web/src/main.tsx` and `apps/web/src/components/auth/RequireAuth.tsx`.
