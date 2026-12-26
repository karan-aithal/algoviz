// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
void tidy(int* a, int* e) {
  for (bool moved = true; moved;) {
    moved = false;
    for (int* p = a; p + 1 != e; ++p)
      if (p[0] > p[1]) { int t = *p; *p = p[1]; p[1] = t; moved = true; }
  }
}
int main() {
  int a[] = {5, 1, 4, 2, 8, 0};
  tidy(a, a + 6);
  for (int x : a) cout << x;
}
