import { useAlgorithmStore } from "../../store/useAlgorithmStore";
import "../../styles/InspectorPanel.scss";

type AlgoDescriptor = {
  description: string;
  complexity: { best: string; average: string; worst: string; space: string };
  pseudocode: { line: string; highlight?: boolean }[];
};

const DESCRIPTORS: Record<string, AlgoDescriptor> = {
  BubbleSort: {
    description:
      "A simple sorting algorithm that repeatedly steps through the input list, comparing adjacent elements and swapping them if needed.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      { line: "for i = 0 to n-1" },
      { line: "  for j = 0 to n-i-1" },
      { line: "    if A[j] > A[j+1]", highlight: true },
      { line: "      swap A[j], A[j+1]" },
    ],
  },
  SelectionSort: {
    description:
      "Divides the list into a sorted and unsorted region, repeatedly selecting the smallest element from the unsorted region and moving it to the end of the sorted region.",
    complexity: { best: "O(n²)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      { line: "for i = 0 to n-1" },
      { line: "  minIdx = i" },
      { line: "  for j = i+1 to n-1" },
      { line: "    if A[j] < A[minIdx]", highlight: true },
      { line: "      minIdx = j" },
      { line: "  swap A[i], A[minIdx]" },
    ],
  },
  InsertionSort: {
    description:
      "Builds the sorted array one element at a time by repeatedly taking the next element and inserting it into its correct position among the already-sorted elements.",
    complexity: { best: "O(n)", average: "O(n²)", worst: "O(n²)", space: "O(1)" },
    pseudocode: [
      { line: "for i = 1 to n-1" },
      { line: "  key = A[i]" },
      { line: "  j = i - 1" },
      { line: "  while j >= 0 and A[j] > key", highlight: true },
      { line: "    A[j+1] = A[j]" },
      { line: "    j = j - 1" },
      { line: "  A[j+1] = key" },
    ],
  },
  QuickSort: {
    description:
      "A divide-and-conquer algorithm that selects a pivot element and partitions the array around it, recursively sorting each partition.",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)", space: "O(log n)" },
    pseudocode: [
      { line: "quickSort(arr, lo, hi)" },
      { line: "  if lo < hi" },
      { line: "    pivot = partition(arr, lo, hi)" },
      { line: "    quickSort(arr, lo, pivot-1)" },
      { line: "    quickSort(arr, pivot+1, hi)" },
      { line: "partition: pivot = arr[hi]", highlight: true },
      { line: "  swap smaller elements left of pivot" },
    ],
  },
  MergeSort: {
    description:
      "A divide-and-conquer algorithm that splits the array in half, recursively sorts each half, then merges the sorted halves back together.",
    complexity: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)", space: "O(n)" },
    pseudocode: [
      { line: "mergeSort(arr, lo, hi)" },
      { line: "  if lo < hi" },
      { line: "    mid = (lo + hi) / 2" },
      { line: "    mergeSort(arr, lo, mid)" },
      { line: "    mergeSort(arr, mid+1, hi)" },
      { line: "    merge(arr, lo, mid, hi)", highlight: true },
    ],
  },
  LinearSearch: {
    description:
      "Sequentially checks each element of the list until a match is found or the whole list has been searched.",
    complexity: { best: "O(1)", average: "O(n)", worst: "O(n)", space: "O(1)" },
    pseudocode: [
      { line: "for i = 0 to n-1" },
      { line: "  if A[i] == target", highlight: true },
      { line: "    return i  // found" },
      { line: "return -1  // not found" },
    ],
  },
  TwoSum: {
    description:
      "Finds two elements that add up to a target in one pass, remembering each value's index in a hash map.",
    complexity: { best: "O(1)", average: "O(n)", worst: "O(n²)", space: "O(n)" },
    pseudocode: [
      { line: "for i = 0 to n-1" },
      { line: "  if target - A[i] in seen", highlight: true },
      { line: "    return [seen[target - A[i]], i]" },
      { line: "  seen[A[i]] = i" },
    ],
  },
  Dedup: {
    description: "Collects the distinct values of the list in a hash set, skipping any value seen before.",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n²)", space: "O(n)" },
    pseudocode: [
      { line: "for i = 0 to n-1" },
      { line: "  if A[i] in seen: skip", highlight: true },
      { line: "  insert A[i] into seen" },
    ],
  },
  LongestConsecutive: {
    description:
      "Finds the longest run of consecutive integers by counting upwards only from values that start a run.",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n²)", space: "O(n)" },
    pseudocode: [
      { line: "set = all values" },
      { line: "for num in set" },
      { line: "  if num - 1 not in set", highlight: true },
      { line: "    length = 1" },
      { line: "    while num + length in set: length++" },
      { line: "    best = max(best, length)" },
    ],
  },
  Intersection: {
    description:
      "Puts the first half of the list in a hash set, then keeps each value of the second half that is in it.",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n²)", space: "O(n)" },
    pseudocode: [
      { line: "setA = first half" },
      { line: "for x in second half" },
      { line: "  if x in setA", highlight: true },
      { line: "    add x to result" },
    ],
  },
  TopKFrequent: {
    description: "Counts how often each value occurs, sorts by count and returns the k most frequent.",
    complexity: { best: "O(n)", average: "O(n log n)", worst: "O(n²)", space: "O(n)" },
    pseudocode: [
      { line: "for x in A: counts[x]++", highlight: true },
      { line: "sort (value, count) by count, descending" },
      { line: "return first k values" },
    ],
  },
  GroupAnagrams: {
    description:
      "Groups items that share a key in a hash map of lists. Numbers stand in for words here: the key is the value modulo 10.",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n²)", space: "O(n)" },
    pseudocode: [
      { line: "for x in A" },
      { line: "  buckets[x mod 10].append(x)", highlight: true },
      { line: "return every bucket" },
    ],
  },
  SlidingWindow: {
    description:
      "Moves a window along the sequence: new items enter on the right, old ones leave on the left, so nothing is counted again from the start.",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n²)", space: "O(n)" },
    pseudocode: [
      { line: "for right = 0 to n-1" },
      { line: "  add A[right] to window" },
      { line: "  while window breaks the rule", highlight: true },
      { line: "    drop its oldest item" },
      { line: "  update the answer from window" },
    ],
  },
  BinarySearch: {
    description: "Finds a value in a sorted list by halving the search range after each comparison.",
    complexity: { best: "O(1)", average: "O(log n)", worst: "O(log n)", space: "O(1)" },
    pseudocode: [
      { line: "while left <= right" },
      { line: "  mid = (left + right) / 2" },
      { line: "  if A[mid] == target: return mid", highlight: true },
      { line: "  if A[mid] < target: left = mid + 1" },
      { line: "  else: right = mid - 1" },
      { line: "return -1" },
    ],
  },
  Kadane: {
    description:
      "Finds the largest sum of a contiguous stretch by dropping the running sum whenever it turns negative.",
    complexity: { best: "O(n)", average: "O(n)", worst: "O(n)", space: "O(1)" },
    pseudocode: [
      { line: "for i = 1 to n-1" },
      { line: "  if current < 0: current = A[i]", highlight: true },
      { line: "  else: current += A[i]" },
      { line: "  best = max(best, current)" },
    ],
  },
};

// detected names that have a written description above
const DESCRIBED: Record<string, string> = {
  "Bubble sort": "BubbleSort",
  "Selection sort": "SelectionSort",
  "Insertion sort": "InsertionSort",
  "Quick sort": "QuickSort",
  "Merge sort": "MergeSort",
  "Binary search": "BinarySearch",
  "Sliding window": "SlidingWindow",
};

export function InspectorPanel() {
  const selected = useAlgorithmStore((s) => s.selectedName);
  const findings = useAlgorithmStore((s) => s.findings);
  const guess = useAlgorithmStore((s) => s.guess);
  const asking = useAlgorithmStore((s) => s.asking);
  const uses = useAlgorithmStore((s) => s.uses);
  // what the run did counts for more than what the function is called; unknown
  // names get no description, not another algorithm's
  const key = findings.length ? DESCRIBED[findings[0].name] : guess ? undefined : selected;
  const descriptor = key ? DESCRIPTORS[key] : undefined;

  return (
    <div className="inspector-panel">
      <div className="inspector-panel__header">Inspector</div>
      <div className="inspector-panel__body">
        <section>
          <h3 className="inspector-panel__title">
            <span className="material-symbols-outlined">info</span>
            {findings.length ? `Detected: ${findings[0].name}` : guess ? `Guess: ${guess.name}` : asking ? "Asking local model…" : (selected ?? "No algorithm")}
          </h3>
          {findings.map((f, i) => (
            <p key={f.id} className="inspector-panel__description">
              {i > 0 && <strong>Also: {f.name}. </strong>}
              {f.why.replaceAll("`", "")}.
              {f.lines.length > 0 && ` Line${f.lines.length > 1 ? "s" : ""} ${f.lines.join(", ")}.`}
            </p>
          ))}
          {findings.length > 0 && asking && <p className="inspector-panel__description">Asking local model for the main technique…</p>}
          {guess && (
            <p className="inspector-panel__description">
              {findings.length > 0 && <strong>Guess: {guess.name}. </strong>}
              {guess.reason}
              {guess.line && ` Line ${guess.line}.`}
              {guess.also && ` May also use: ${guess.also}.`} A local model&apos;s guess, not checked.
            </p>
          )}
          {(descriptor || (!findings.length && !guess)) && (
            <p className="inspector-panel__description">
              {descriptor?.description ?? (uses.length ? `Algorithm not recognised. It uses: ${uses.join(", ")}.` : selected ? "Not recognised." : "Compile to see details.")}
            </p>
          )}
        </section>

        {descriptor && (
          <>
            <section className="inspector-panel__complexity">
              <div className="inspector-panel__complexity-item">
                <span className="inspector-panel__complexity-label">Time</span>
                <span className="inspector-panel__complexity-value">{descriptor.complexity.average}</span>
              </div>
              <span className="inspector-panel__complexity-dot">·</span>
              <div className="inspector-panel__complexity-item">
                <span className="inspector-panel__complexity-label">Space</span>
                <span className="inspector-panel__complexity-value">{descriptor.complexity.space}</span>
              </div>
            </section>

            <section>
              <h4 className="inspector-panel__card-title">
                <span className="material-symbols-outlined">code</span> Pseudocode
              </h4>
              <div className="inspector-panel__pseudocode">
                {descriptor.pseudocode.map((row, idx) => (
                  <div
                    key={idx}
                    className={`inspector-panel__pseudo-line${row.highlight ? " inspector-panel__pseudo-line--active" : ""}`}
                    style={{ paddingLeft: `${(row.line.match(/^\s*/)?.[0].length ?? 0) * 4 + 8}px` }}
                  >
                    {row.line.trim()}
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
