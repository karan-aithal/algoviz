# Supported C++ Subset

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
```

When no annotation is present, the parser walks the AST and applies these
heuristics (in priority order, first match wins per construct):

1. An int index pair named (`left`,`right`) | (`l`,`r`) | (`lo`,`hi`) |
   (`start`,`end`), both used to subscript the same array/string, becomes a
   window region plus pointer roles — only if exactly one such pair exists.
2. Variables named `slow`/`fast` become pointer roles.
3. A hashmap written only via `++`/`+= 1` on a subscript becomes a freqmap
   hint. If there are exactly two such maps and one is populated only before
   the main loop from a parameter (then only read), it becomes the
   `needTarget` of the other.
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
