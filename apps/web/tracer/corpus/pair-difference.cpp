// expect: two-pointers
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {8, 1, 5, 12, 3, 20};
  sort(a.begin(), a.end());
  int slow = 0, fast = 1, want = 7;
  bool found = false;
  while (fast < (int)a.size()) {
    int gap = a[fast] - a[slow];
    if (gap == want && slow != fast) { found = true; break; }
    if (gap < want) fast++;
    else slow++;
  }
  cout << (found ? "yes" : "no") << " " << slow << " " << fast;
}
