import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface VirtualFile {
  id: string;
  name: string;
  content: string;
  isBuiltIn: boolean;
}

interface FileStoreState {
  files: VirtualFile[];
  activeFileId: string | null;

  openFile(id: string): void;
  createFile(name: string, content?: string): string; // returns new id
  updateFile(id: string, content: string): void;
  deleteFile(id: string): void;
  renameFile(id: string, newName: string): void;
}

// ── Built-in C++ source templates ────────────────────────────────────────────

const BUBBLE_SORT_CPP = `void bubbleSort(int arr[], int n) {
  for (int i = 0; i < n - 1; i++) {
    for (int j = 0; j < n - i - 1; j++) {
      // Compare adjacent elements
      if (arr[j] > arr[j + 1]) {
        // Swap them if they are in wrong order
        int tmp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = tmp;
      }
    }
  }
}`;

const SELECTION_SORT_CPP = `void selectionSort(int arr[], int n) {
  for (int i = 0; i < n - 1; i++) {
    int minIdx = i;
    for (int j = i + 1; j < n; j++) {
      // Find minimum in the unsorted portion
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx != i) {
      int tmp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = tmp;
    }
  }
}`;

const INSERTION_SORT_CPP = `void insertionSort(int arr[], int n) {
  for (int i = 1; i < n; i++) {
    int j = i;
    // Shift elements to the right to make room
    while (j > 0 && arr[j - 1] > arr[j]) {
      int tmp = arr[j - 1];
      arr[j - 1] = arr[j];
      arr[j] = tmp;
      j--;
    }
  }
}`;

const QUICK_SORT_CPP = `int partition(int arr[], int lo, int hi) {
  int pivot = arr[hi];
  int i = lo;
  for (int j = lo; j < hi; j++) {
    if (arr[j] < pivot) {
      int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      i++;
    }
  }
  int tmp = arr[i]; arr[i] = arr[hi]; arr[hi] = tmp;
  return i;
}

void quickSort(int arr[], int lo, int hi) {
  if (lo >= hi) return;
  int p = partition(arr, lo, hi);
  quickSort(arr, lo, p - 1);
  quickSort(arr, p + 1, hi);
}`;

const MERGE_SORT_CPP = `void merge(int arr[], int lo, int mid, int hi) {
  int i = lo, j = mid + 1;
  while (i <= mid && j <= hi) {
    if (arr[i] <= arr[j]) {
      i++;
    } else {
      int val = arr[j];
      for (int k = j; k > i; k--) arr[k] = arr[k - 1];
      arr[i] = val;
      i++; mid++; j++;
    }
  }
}

void mergeSort(int arr[], int lo, int hi) {
  if (lo >= hi) return;
  int mid = (lo + hi) / 2;
  mergeSort(arr, lo, mid);
  mergeSort(arr, mid + 1, hi);
  merge(arr, lo, mid, hi);
}`;

const LINEAR_SEARCH_CPP = `int linearSearch(int arr[], int n, int target) {
  for (int i = 0; i < n; i++) {
    // Check if current element matches target
    if (arr[i] == target) {
      return i; // Found at index i
    }
  }
  return -1; // Not found
}`;

// ── Built-in files ────────────────────────────────────────────────────────────

const BUILT_IN_FILES: VirtualFile[] = [
  { id: "builtin-bubble",    name: "bubble_sort.cpp",    content: BUBBLE_SORT_CPP,    isBuiltIn: true },
  { id: "builtin-selection", name: "selection_sort.cpp", content: SELECTION_SORT_CPP, isBuiltIn: true },
  { id: "builtin-insertion", name: "insertion_sort.cpp", content: INSERTION_SORT_CPP, isBuiltIn: true },
  { id: "builtin-quick",     name: "quick_sort.cpp",     content: QUICK_SORT_CPP,     isBuiltIn: true },
  { id: "builtin-merge",     name: "merge_sort.cpp",     content: MERGE_SORT_CPP,     isBuiltIn: true },
  { id: "builtin-linear",    name: "linear_search.cpp",  content: LINEAR_SEARCH_CPP,  isBuiltIn: true },
];

// ── Store ─────────────────────────────────────────────────────────────────────

let userFileCounter = 1;

export const useFileStore = create<FileStoreState>()(
  persist(
    (set, _get) => ({
      files: BUILT_IN_FILES,
      activeFileId: "builtin-bubble",

      openFile: (id) => set({ activeFileId: id }),

      createFile: (name, content = "") => {
        const id = `user-${Date.now()}-${userFileCounter++}`;
        set((s) => ({ files: [...s.files, { id, name, content, isBuiltIn: false }] }));
        set({ activeFileId: id });
        return id;
      },

      updateFile: (id, content) =>
        set((s) => ({
          files: s.files.map((f) => (f.id === id ? { ...f, content } : f)),
        })),

      deleteFile: (id) =>
        set((s) => {
          const remaining = s.files.filter((f) => f.id !== id);
          const newActive =
            s.activeFileId === id ? (remaining[0]?.id ?? null) : s.activeFileId;
          return { files: remaining, activeFileId: newActive };
        }),

      renameFile: (id, newName) =>
        set((s) => ({
          files: s.files.map((f) => (f.id === id ? { ...f, name: newName } : f)),
        })),
    }),
    {
      name: "algoviz-files",
      // Only persist user-created files (built-ins are always regenerated)
      partialize: (s) => ({
        files: s.files.filter((f) => !f.isBuiltIn),
        activeFileId: s.activeFileId,
      }),
      merge: (persisted: unknown, current) => {
        const p = (typeof persisted === "object" && persisted !== null ? persisted : {}) as Partial<FileStoreState>;
        return {
          ...current,
          files: [
            ...BUILT_IN_FILES,
            ...((p.files as VirtualFile[]) ?? []),
          ],
          activeFileId: p.activeFileId ?? "builtin-bubble",
        };
      },
    }
  )
);
