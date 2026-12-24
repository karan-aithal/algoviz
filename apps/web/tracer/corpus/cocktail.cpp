// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {5, 1, 4, 2, 8, 0, 3};
  bool moved = true;
  int s = 0, e = a.size() - 1;
  while (moved) {
    moved = false;
    for (int i = s; i < e; i++) {
      if (a[i] > a[i + 1]) {
        swap(a[i], a[i + 1]);
        moved = true;
      }
    }
    e--;
    for (int i = e; i > s; i--) {
      if (a[i - 1] > a[i]) {
        swap(a[i - 1], a[i]);
        moved = true;
      }
    }
    s++;
  }
  for (int x : a) cout << x << " ";
}
