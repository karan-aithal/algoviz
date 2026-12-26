// expect: sorting:Heap sort
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
struct Heap {
  vector<int> a;
  void add(int x) {
    a.push_back(x);
    int i = a.size() - 1;
    while (i && a[(i - 1) / 2] > a[i]) { swap(a[i], a[(i - 1) / 2]); i = (i - 1) / 2; }
  }
  int pop() {
    int top = a[0];
    a[0] = a.back();
    a.pop_back();
    size_t i = 0;
    while (2 * i + 1 < a.size()) {
      size_t c = 2 * i + 1;
      if (c + 1 < a.size() && a[c + 1] < a[c]) c++;
      if (a[i] <= a[c]) break;
      swap(a[i], a[c]);
      i = c;
    }
    return top;
  }
};
int main() {
  Heap h;
  for (int x : {5, 2, 8, 1, 9, 3}) h.add(x);
  vector<int> out;
  while (!h.a.empty()) out.push_back(h.pop());
  for (int x : out) cout << x << " ";
}
