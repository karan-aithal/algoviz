import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface VirtualFile {
  id: string;
  name: string;
  content: string;
  isBuiltIn: boolean;
  folderId?: string | null;
}

export interface VirtualFolder {
  id: string;
  name: string;
}

interface FileStoreState {
  files: VirtualFile[];
  folders: VirtualFolder[];
  activeFileId: string | null;

  openFile(id: string): void;
  createFile(name: string, content?: string, folderId?: string | null): string; // returns new id
  createFolder(name: string): string; // returns new id
  updateFile(id: string, content: string): void;
  deleteFile(id: string): void;
  renameFile(id: string, newName: string): void;
  renameFolder(id: string, newName: string): void;
  deleteFolder(id: string): void; // moves contained files to root, no data loss
  moveFile(id: string, folderId: string | null): void;

  /** Swap the whole user-file set at once (loading a cloud workspace). */
  replaceAll(files: VirtualFile[], folders: VirtualFolder[], activeFileId: string | null): void;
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
}
// @viz pointer i=i`;

const TWO_SUM_CPP = `vector<int> twoSum(int nums[], int n, int target) {
  // hashmap: value -> index, one pass
  unordered_map<int, int> seen;
  for (int i = 0; i < n; i++) {
    int complement = target - nums[i];
    if (seen.count(complement)) {
      return {seen[complement], i}; // indices of the matching pair
    }
    seen[nums[i]] = i;
  }
  return {};
}`;

const DEDUP_CPP = `void dedup(int nums[], int n) {
  // hashset: skip values already seen
  unordered_set<int> seen;
  for (int i = 0; i < n; i++) {
    if (seen.count(nums[i])) continue;
    seen.insert(nums[i]);
  }
}`;

const LONGEST_CONSECUTIVE_CPP = `int longestConsecutive(int nums[], int n) {
  unordered_set<int> set(nums, nums + n);
  int best = 0;
  for (int num : set) {
    if (set.count(num - 1)) continue; // not a chain start
    int length = 1;
    while (set.count(num + length)) length++;
    best = max(best, length);
  }
  return best;
}`;

const INTERSECTION_CPP = `vector<int> intersection(int nums[], int n) {
  // first half = set A, second half checked against it
  int mid = (n + 1) / 2;
  unordered_set<int> setA(nums, nums + mid);
  vector<int> result;
  for (int i = mid; i < n; i++) {
    if (setA.count(nums[i])) result.push_back(nums[i]);
  }
  return result;
}`;

const TOP_K_FREQUENT_CPP = `vector<int> topKFrequent(int nums[], int n, int k) {
  unordered_map<int, int> counts;
  for (int i = 0; i < n; i++) counts[nums[i]]++;
  // sort by frequency, take top k
  vector<pair<int,int>> sorted(counts.begin(), counts.end());
  sort(sorted.begin(), sorted.end(), [](auto& a, auto& b) { return a.second > b.second; });
  vector<int> result;
  for (int i = 0; i < k && i < (int)sorted.size(); i++) result.push_back(sorted[i].first);
  return result;
}`;

const GROUP_ANAGRAMS_CPP = `vector<vector<int>> groupAnagrams(int nums[], int n) {
  // numeric stand-in: bucket by value % 10
  unordered_map<int, vector<int>> buckets;
  for (int i = 0; i < n; i++) {
    int bucket = ((nums[i] % 10) + 10) % 10;
    buckets[bucket].push_back(nums[i]);
  }
  vector<vector<int>> groups;
  for (auto& entry : buckets) groups.push_back(entry.second);
  return groups; // one group per bucket
}`;

const SLIDING_WINDOW_CPP = `int slidingWindow(int nums[], int n) {
  // longest window with all-distinct values
  unordered_set<int> window;
  int left = 0, maxLen = 0;
  for (int right = 0; right < n; right++) {
    while (window.count(nums[right])) {
      window.erase(nums[left]);
      left++;
    }
    window.insert(nums[right]);
    maxLen = max(maxLen, right - left + 1);
  }
  return maxLen;
}`;

const BINARY_SEARCH_CPP = `int binarySearch(int nums[], int n, int target) {
  int left = 0, right = n - 1;
  while (left <= right) {
    int mid = (left + right) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}
// binary search needs sorted input: this sorts the array before the call
// @viz sorted
// @viz window left right
// @viz pointer left=left right=right mid=mid`;

const KADANE_CPP = `int kadane(int nums[], int n) {
  int currentSum = nums[0], maxSum = nums[0], start = 0;
  for (int i = 1; i < n; i++) {
    if (currentSum < 0) { currentSum = nums[i]; start = i; }
    else { currentSum += nums[i]; }
    maxSum = max(maxSum, currentSum);
  }
  return maxSum;
}
// @viz pointer i=i`;

// ── Built-in files ────────────────────────────────────────────────────────────

const BUILT_IN_FILES: VirtualFile[] = [
  { id: "builtin-bubble",    name: "bubble_sort.cpp",    content: BUBBLE_SORT_CPP,    isBuiltIn: true },
  { id: "builtin-selection", name: "selection_sort.cpp", content: SELECTION_SORT_CPP, isBuiltIn: true },
  { id: "builtin-insertion", name: "insertion_sort.cpp", content: INSERTION_SORT_CPP, isBuiltIn: true },
  { id: "builtin-quick",     name: "quick_sort.cpp",     content: QUICK_SORT_CPP,     isBuiltIn: true },
  { id: "builtin-merge",     name: "merge_sort.cpp",     content: MERGE_SORT_CPP,     isBuiltIn: true },
  { id: "builtin-linear",    name: "linear_search.cpp",  content: LINEAR_SEARCH_CPP,  isBuiltIn: true },
  { id: "builtin-two-sum",       name: "two_sum.cpp",             content: TWO_SUM_CPP,              isBuiltIn: true },
  { id: "builtin-dedup",         name: "dedup.cpp",                content: DEDUP_CPP,                isBuiltIn: true },
  { id: "builtin-longest-cons",  name: "longest_consecutive.cpp",  content: LONGEST_CONSECUTIVE_CPP,  isBuiltIn: true },
  { id: "builtin-intersection",  name: "intersection.cpp",         content: INTERSECTION_CPP,         isBuiltIn: true },
  { id: "builtin-top-k",         name: "top_k_frequent.cpp",       content: TOP_K_FREQUENT_CPP,       isBuiltIn: true },
  { id: "builtin-group-anagrams",name: "group_anagrams.cpp",       content: GROUP_ANAGRAMS_CPP,       isBuiltIn: true },
  { id: "builtin-sliding-window",name: "sliding_window.cpp",       content: SLIDING_WINDOW_CPP,       isBuiltIn: true },
  { id: "builtin-binary-search", name: "binary_search.cpp",        content: BINARY_SEARCH_CPP,        isBuiltIn: true },
  { id: "builtin-kadane",        name: "kadane.cpp",               content: KADANE_CPP,               isBuiltIn: true },
];

export const BUILT_IN_SOURCES: ReadonlySet<string> = new Set(BUILT_IN_FILES.map((f) => f.content));

/** Built-ins are never persisted (local or cloud) — they are regenerated from
 *  source on every load and re-prepended to whatever user files came back. */
export function mergeWithBuiltIns(userFiles: VirtualFile[]): VirtualFile[] {
  return [...BUILT_IN_FILES, ...userFiles.filter((f) => !f.isBuiltIn)];
}

export const DEFAULT_ACTIVE_FILE_ID = "builtin-bubble";

// ── Store ─────────────────────────────────────────────────────────────────────

let userFileCounter = 1;
let userFolderCounter = 1;

// While a cloud workspace is loaded the store holds the server's files, so local
// writes are paused to keep this browser's own files intact.
let cloudLoaded = false;

export const useFileStore = create<FileStoreState>()(
  persist(
    (set, _get) => ({
      files: BUILT_IN_FILES,
      folders: [],
      activeFileId: "builtin-bubble",

      openFile: (id) => set({ activeFileId: id }),

      createFile: (name, content = "", folderId = null) => {
        const id = `user-${Date.now()}-${userFileCounter++}`;
        set((s) => ({ files: [...s.files, { id, name, content, isBuiltIn: false, folderId }] }));
        set({ activeFileId: id });
        return id;
      },

      createFolder: (name) => {
        const id = `folder-${Date.now()}-${userFolderCounter++}`;
        set((s) => ({ folders: [...s.folders, { id, name }] }));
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

      renameFolder: (id, newName) =>
        set((s) => ({
          folders: s.folders.map((fo) => (fo.id === id ? { ...fo, name: newName } : fo)),
        })),

      deleteFolder: (id) =>
        set((s) => ({
          folders: s.folders.filter((fo) => fo.id !== id),
          files: s.files.map((f) => (f.folderId === id ? { ...f, folderId: null } : f)),
        })),

      moveFile: (id, folderId) =>
        set((s) => ({
          files: s.files.map((f) => (f.id === id ? { ...f, folderId } : f)),
        })),

      replaceAll: (files, folders, activeFileId) => {
        const merged = mergeWithBuiltIns(files);
        set({
          files: merged,
          folders,
          activeFileId:
            activeFileId && merged.some((f) => f.id === activeFileId)
              ? activeFileId
              : DEFAULT_ACTIVE_FILE_ID,
        });
      },
    }),
    {
      name: "algoviz-files",
      storage: createJSONStorage(() => ({
        getItem: (key) => localStorage.getItem(key),
        setItem: (key, value) => { if (!cloudLoaded) localStorage.setItem(key, value); },
        removeItem: (key) => localStorage.removeItem(key),
      })),
      // Only persist user-created files (built-ins are always regenerated)
      partialize: (s) => ({
        files: s.files.filter((f) => !f.isBuiltIn),
        folders: s.folders,
        activeFileId: s.activeFileId,
      }),
      merge: (persisted: unknown, current) => {
        const p = (typeof persisted === "object" && persisted !== null ? persisted : {}) as Partial<FileStoreState>;
        return {
          ...current,
          files: mergeWithBuiltIns((p.files as VirtualFile[]) ?? []),
          folders: (p.folders as VirtualFolder[]) ?? [],
          activeFileId: p.activeFileId ?? DEFAULT_ACTIVE_FILE_ID,
        };
      },
    }
  )
);

/** Call before putting a cloud workspace's files in the store. */
export function holdCloudFiles() {
  cloudLoaded = true;
}

/** Swap the cloud workspace's files back out for this browser's own. */
export function restoreLocalFiles() {
  if (!cloudLoaded) return;
  cloudLoaded = false;
  void useFileStore.persist.rehydrate(); // synchronous for localStorage
}
