# Supported C++

## What runs

With the local tracer (Linux with `g++`, `gdb` and `bwrap`), code is compiled
as C++20 with `#include <bits/stdc++.h>` and `using namespace std;` already in
place. Anything `g++` accepts runs, within the limits in `ARCH.md`.

Code with its own `main()` runs as written. If it reads standard input, a
`stdin` field appears.

Code without a `main()` gets one. The entry point is the last defined function,
or the one named by `// @viz entry <name>`. These parameter types are filled in
for you and can be edited:

- numbers, `bool`, `char` and `string`
- `vector<string>`, one string per line
- arrays and vectors of numbers, `bool` or `char`, and grids of them
- pointers to linked list or binary tree nodes
- graphs: a grid parameter with a graph name gets a default graph

A method of a class works when the class can be default-constructed. For any
other parameter type, add a `main()`.

Without the tracer (a deployed build, or a machine missing the tools), the
built-in interpreter runs instead. It covers only part of C++.

## What gets drawn

With the tracer, the value and the name of a variable decide the widget:

| Data | Drawn as |
|---|---|
| array, `vector` | array |
| `vector` of vectors, 2D array | grid |
| `stack`, `queue`, `deque`, `priority_queue`, `list` | by access order |
| `map`, `set` | key and value table |
| pointers to `next` or `left`/`right` nodes | linked list or tree |
| `graph`, `adj*`, `*Graph`: adjacency list, map, weighted pairs or square matrix | nodes and edges |
| recursion | call tree |

Graphs of more than 50 nodes stay a grid. Edge lists and grids read as graphs
(islands problems) are not drawn as graphs.

## `@viz` annotations

`// @viz ...` comments are optional directives placed directly above (or on) a
statement. They override the automatic heuristics below when present, so you
can force a specific visualization without renaming variables. A malformed
directive is ignored (with a `console.warn`) rather than causing an error.

Grammar:

```
// @viz window <leftVar> <rightVar>
// @viz freq <mapVar> [need=<mapVar>]
// @viz set <var>
// @viz pointer <role>=<var> [<role>=<var> ...]     roles: left right i j k slow fast mid
// @viz chart <arrayVar>
// @viz board <matrixVar> [box=<n>]
// @viz aggregate <var> [<var> ...]
// @viz off
// @viz entry <function>     tracer only: which function to run
// @viz sorted               tracer only: sort the input array first
// @viz graph <var>          tracer only: draw this adjacency list or matrix
```

When no annotation is present, these heuristics apply (in priority order, first
match wins per construct). The tracer reads the facts from the running program;
the interpreter reads them from the parsed source.

1. An int index pair named (`left`,`right`) | (`l`,`r`) | (`lo`,`hi`) |
   (`start`,`end`), both used to subscript the same array/string, becomes a
   window region plus pointer roles — only if exactly one such pair exists.
2. Variables named `slow`/`fast` become pointer roles.
3. A hashmap written only via `++`/`+= 1` on a subscript becomes a freqmap
   hint. In the interpreter, if there are exactly two such maps and one is
   populated only before the main loop from a parameter (then only read), it
   becomes the `needTarget` of the other. With the tracer, say so with
   `// @viz freq <map> need=<map>`.
4. A hashset, or any map/set named `seen`/`visited`/`used`, becomes a set
   hint.
5. Scalars named `max*`/`min*`/`best`/`res`/`result`/`count`/`ans`
   (int/long/double) become aggregate entries, labeled with the variable
   name.
6. A `vector<vector<T>>` parameter with 3+ equal-length rows becomes a board
   hint; `boxSize` is 3 when the matrix is 9x9.

All hints are optional — code that matches nothing renders exactly as it did
before this feature existed.

### 2D matrix overlays

Every `vector<vector<T>>` — parameter or local — renders as a square grid with
index gutters on the top and left edges. The grid is never scrolled or clipped —
it always renders whole, and cells shrink (40px → 20px) as the column count
grows so wide tables stay manageable; a grid wider than the panel is reached by
panning or zooming the canvas. Three overlays stack on top of it, all driven by
the live values in the current step (no annotation):

- **Crosshair** — the row and column of the active cell get a faint wash, and
  their index labels light up (Set Matrix Zeroes).
- **Boundary walls** — when the step has a live quad of scalars named
  `top`/`bottom`/`left`/`right` (also `t`/`b`/`l`/`r`,
  `rowStart`/`rowEnd`/`colStart`/`colEnd`, `startRow`/`endRow`/`startCol`/`endCol`,
  `rowBegin`/`rowEnd`/`colBegin`/`colEnd`, `up`/`down`/`left`/`right`) whose
  values land inside the matrix, those four lines are drawn as thick edges and
  everything outside them dims (Spiral Matrix).
- **Visit trail** — visited cells keep a tint and a corner number giving the
  order they were first touched. Suppressed when cells are revisited much more
  than once on average, so dp fills stay unnumbered.

### Worked example: sliding window

```cpp
// @viz window left right
int lengthOfLongestSubstring(string s) {
    unordered_set<char> seen;
    int left = 0, maxLen = 0;
    // @viz aggregate maxLen
    for (int right = 0; right < s.size(); right++) {
        while (seen.count(s[right])) {
            seen.erase(s[left]);
            left++;
        }
        seen.insert(s[right]);
        maxLen = max(maxLen, right - left + 1);
    }
    return maxLen;
}
```

Here `// @viz window left right` pins the window region to `left`/`right`
even though the heuristic would already have found this pair; `// @viz
aggregate maxLen` forces `maxLen` into the aggregates footer. `seen` is
picked up automatically as a set hint (rule 4) with no annotation needed.
