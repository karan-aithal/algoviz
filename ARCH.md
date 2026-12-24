# AlgoViz architecture

AlgoViz runs C++ and shows what it does, one step at a time. There are two ways
to get the steps:

1. **Tracer** (primary): `g++` compiles the code and `gdb` runs it line by line
   on your own machine.
2. **Built-in engines** (fallback): TypeScript in the browser, used only when
   the tracer is unavailable.

Both produce the same `Step[]`, so the renderers, timeline and panels do not
care which one ran.

```
editor source + inputs
        |
    visualize()  -- POST /api/trace --> harness -> g++ -> gdb   (in bubblewrap)
        |                                                 |
        |                                   one record per executed line
        |                                                 |
        |                              project() -----> Step[]
        |
        +-- no tracer --> CppCompilerService.compile() --> Step[]
                                                             |
                                       playback engine -> renderers
```

## Layout

| Path | Contents |
|---|---|
| `apps/web` | React 19 + Vite app: editor (Monaco), visualizer, panels, stores (zustand) |
| `apps/web/tracer` | Vite plugin and gdb scripts that run and trace code |
| `apps/web/src/services/trace` | Turns trace records into steps |
| `apps/web/src/services/CppCompilerService.ts` | Fallback entry point |
| `packages/core` | `Step` model, runtime collections, playback engine |
| `packages/parser` | Fallback lexer, parser and interpreter; visualization hints used by both paths |
| `packages/algorithms` | Fallback hand-written animations of the built-ins |
| `packages/shared` | Shared types, enums, errors and limits |
| `supabase` | Accounts and workspaces |

## Tracer

`tracer/plugin.ts` mounts `POST /api/trace` on the Vite dev and preview
servers. It needs Linux, `g++`, `gdb` with Python, and `bwrap`.

| File | Job |
|---|---|
| `plugin.ts` | Request guard, sandbox, precompiled header, compile, run |
| `harness.ts` | Writes a `main()` for code that has none and reports the inputs it used |
| `sig.py` | Reads function names, parameters and types through gdb |
| `trace.py` | Steps through `solution.cpp` and writes one JSON record per line |
| `nodes.py` | Recognises linked list and tree node structs |

- Without a `main()`, the entry point is the last defined function, or the one
  named by `// @viz entry`.
- `ListNode` and `TreeNode` are supplied when the code uses them without
  defining them.
- The precompiled header is cached in `~/.cache/algoviz`.

### Sandbox and request guard

Compiling and running happen inside `bwrap` with no network, a cleared
environment and no home folder. The system and tracer folders are read-only and
only the temporary job folder is writable.

The endpoint runs code, so it accepts only JSON `POST` requests from a loopback
address, with a loopback `Host` and a matching `Origin`.

Limits: 2000 steps, 200 elements per container, nesting depth 4, 15 s run time,
30 s per compile, 4 GB memory per process, 256 processes and threads per
sandbox (needs Linux 5.14 or later; older kernels count all of your processes).

## Projector

`services/trace/project.ts` compares neighbouring records to find swaps, writes,
inserts and deletes. `graph.ts` reads adjacency lists and matrices. Widgets are
passed to the renderer through keys in `Step.variables`:

| Key | Widget |
|---|---|
| `__namedArrays__` | arrays, stacks, queues, deques, heaps, lists |
| `__matrices__` | grids |
| `__hashmaps__` | maps and sets |
| `__nodes__` | linked lists and trees |
| `__graphs__` | graphs |
| `__callTree__`, `__callPath__` | recursion |

`types.ts` defines the wire format shared with `trace.py`.

## Fallback

`visualize()` returns `null` when `/api/trace` does not exist or its tools are
missing, and `App.tsx` then calls `CppCompilerService`:

- An untouched built-in plays its hand-written animation from
  `packages/algorithms`.
- Anything else goes through the interpreter in `packages/parser`, which covers
  only part of C++.

The fallback runs in the browser and does not draw stacks, queues, heaps,
linked lists, trees or graphs as such. A deployed static build has only the
fallback.

## Commands

| Command | Where | Does |
|---|---|---|
| `pnpm dev` | repository root | dev server on port 5174 |
| `node tracer/check.mjs` | `apps/web` | end-to-end check of tracer and fallback |
| `pnpm build` | repository root | production build |

See `SUPPORTED_CPP_SUBSET.md` for what runs and for the `// @viz` directives.

## Recognition

`services/trace/recognize.ts`, with more rules in `patterns.ts`, names the
algorithm from what the run did, not from function or variable names, and lists
the lines that show it. A few unmistakable shapes are read from the code when the
run ends too soon to show them. When no rule matches, `POST /api/explain` (`tracer/explain.ts`, same guard as the tracer)
asks a model on this machine, with the data structures the run used, and the
Inspector labels the answer a guess. With no answer it lists those structures.

The model server is LM Studio (`127.0.0.1:1234`) or llama.cpp `llama-server`
(`127.0.0.1:8080`). `ALGOVIZ_LLM_PORT` picks another local port. The model is
`qwen/qwen3.5-4b`, which LM Studio loads on first use; `ALGOVIZ_MODEL` changes it. Without a server the app works, with no guess.

```bash
lms server start
# or
llama-server -m model.gguf --host 127.0.0.1 --port 8080 --jinja
```

Rules are scored by `tracer/recognize.check.mjs` on the programs in
`tracer/corpus`: a wrong label fails, a missed one is counted. A loop written on
one line is traced as a single step, so rules can miss it.
