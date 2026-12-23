# AlgoViz

Write C++, run it, and watch it execute step by step: arrays, matrices, maps,
stacks, queues, heaps, linked lists, trees and graphs.

## Requirements

- Node 24 and pnpm 11
- For the tracer (real `g++` execution): Linux 5.14 or newer with `g++`, `gdb`
  (with Python), `bwrap` and `prlimit`

Without the tracer, Run falls back to the in-browser engine, which supports only
part of C++ (see [SUPPORTED_CPP_SUBSET.md](SUPPORTED_CPP_SUBSET.md)).

## Run

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # fill in your Supabase URL and anon key
pnpm dev
```

The app is served on port 5174. Database migrations for accounts and
workspaces are in `supabase/migrations`.

## Check

```bash
pnpm test                          # tracer checks (Linux)
pnpm build                         # type-check and build
pnpm --filter @algoviz/web lint
```

## Layout

| Path | Contents |
|---|---|
| `apps/web` | React app: editor, visualizer, panels |
| `apps/web/tracer` | Compiles and traces code inside a sandbox |
| `packages/core` | Step model and playback engine |
| `packages/parser`, `packages/algorithms` | Fallback in-browser engine |
| `packages/shared` | Shared types and limits |
| `supabase` | Accounts and workspaces |

[ARCH.md](ARCH.md) describes how it works.
