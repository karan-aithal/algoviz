// expect: sorting:Bubble sort
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  float t[] = {3.5, 1.25, 9, 2.5, 7};
  int n = 5;
  bool moved = true;
  while (moved) {
    moved = false;
    for (int i = 1; i < n; i++)
      if (t[i] < t[i - 1]) {
        float x = t[i];
        t[i] = t[i - 1];
        t[i - 1] = x;
        moved = true;
      }
    n--;
  }
  for (float x : t) cout << x << " ";
}
