// expect: sorting:Heap sort
#include <bits/stdc++.h>
using namespace std;
void siftDown(vector<int>& h, int root, int end) {
  while (2 * root + 1 < end) {
    int child = 2 * root + 1;
    if (child + 1 < end && h[child] < h[child + 1]) child++;
    if (h[root] >= h[child]) return;
    swap(h[root], h[child]);
    root = child;
  }
}
int main() {
  vector<int> h = {12, 11, 13, 5, 6, 7};
  int n = h.size();
  for (int s = n / 2 - 1; s >= 0; s--) siftDown(h, s, n);
  for (int end = n - 1; end > 0; end--) {
    swap(h[0], h[end]);
    siftDown(h, 0, end);
  }
  for (int x : h) cout << x << " ";
}
