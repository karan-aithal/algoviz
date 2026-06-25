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
};

export function InspectorPanel() {
  const selected = useAlgorithmStore((s) => s.selectedName);
  const descriptor = (selected && DESCRIPTORS[selected]) || DESCRIPTORS.BubbleSort;

  return (
    <div className="inspector-panel">
      <div className="inspector-panel__header">Inspector</div>
      <div className="inspector-panel__body">
        <section>
          <h3 className="inspector-panel__title">
            <span className="material-symbols-outlined">info</span>
            {selected ?? "Bubble Sort"}
          </h3>
          <p className="inspector-panel__description">{descriptor.description}</p>
        </section>

        <section className="inspector-panel__card">
          <h4 className="inspector-panel__card-title">Complexity</h4>
          <div className="inspector-panel__row">
            <span>Time (Best)</span>
            <span className="inspector-panel__badge inspector-panel__badge--good">{descriptor.complexity.best}</span>
          </div>
          <div className="inspector-panel__row">
            <span>Time (Average)</span>
            <span className="inspector-panel__badge inspector-panel__badge--bad">{descriptor.complexity.average}</span>
          </div>
          <div className="inspector-panel__row">
            <span>Time (Worst)</span>
            <span className="inspector-panel__badge inspector-panel__badge--bad">{descriptor.complexity.worst}</span>
          </div>
          <div className="inspector-panel__divider" />
          <div className="inspector-panel__row">
            <span>Space</span>
            <span className="inspector-panel__badge inspector-panel__badge--good">{descriptor.complexity.space}</span>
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
      </div>
    </div>
  );
}
