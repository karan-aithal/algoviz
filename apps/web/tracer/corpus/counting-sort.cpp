// expect: sorting:Counting sort
// allow: prefix-sum, dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {4, 2, 2, 8, 3, 3, 1};
  vector<int> count(9, 0);
  for (int x : a) count[x]++;
  int at = 0;
  for (int v = 0; v < 9; v++) {
    while (count[v] > 0) {
      a[at++] = v;
      count[v]--;
    }
  }
  for (int x : a) cout << x << " ";
}
