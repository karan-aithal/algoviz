// expect: sorting:Heap sort
#include <bits/stdc++.h>
using namespace std;
class Heap {
  vector<int> d;
  void sink(int i, int n) {
    while (true) {
      int c = 2 * i + 1;
      if (c >= n) return;
      if (c + 1 < n && d[c + 1] > d[c]) c++;
      if (d[i] >= d[c]) return;
      swap(d[i], d[c]);
      i = c;
    }
  }
public:
  Heap(vector<int> v) : d(v) {}
  vector<int> sorted() {
    int n = d.size();
    for (int i = n / 2 - 1; i >= 0; i--) sink(i, n);
    while (n > 1) {
      swap(d[0], d[--n]);
      sink(0, n);
    }
    return d;
  }
};
int main() {
  Heap h({4, 10, 3, 5, 1, 8, 7});
  for (int x : h.sorted()) cout << x << " ";
}
