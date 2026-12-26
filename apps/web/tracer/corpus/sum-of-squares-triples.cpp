// expect: two-pointers
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> n = {3, 1, 4, 6, 5, 10, 8};
  sort(n.begin(), n.end());
  for (int c = n.size() - 1; c > 1; c--) {
    int a = 0, b = c - 1;
    while (a < b) {
      int s = n[a] * n[a] + n[b] * n[b], want = n[c] * n[c];
      if (s == want) { cout << n[a] << n[b] << n[c] << " "; a++; b--; }
      else if (s > want) b--;
      else a++;
    }
  }
}
