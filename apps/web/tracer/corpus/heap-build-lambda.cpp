// expect: sorting:Heap sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 9, 2, 7, 5, 8};
  int n = a.size();
  function<void(int, int)> down = [&](int i, int size) {
    int big = i, l = 2 * i + 1, r = l + 1;
    if (l < size && a[l] > a[big]) big = l;
    if (r < size && a[r] > a[big]) big = r;
    if (big != i) {
      swap(a[i], a[big]);
      down(big, size);
    }
  };
  for (int i = n / 2 - 1; i >= 0; --i) down(i, n);
  for (int end = n - 1; end > 0; --end) {
    swap(a[0], a[end]);
    down(0, end);
  }
  for (int x : a) cout << x << ' ';
}
