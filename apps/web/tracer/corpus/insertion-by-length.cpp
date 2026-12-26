// expect: sorting:Insertion sort
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> w = {"banana", "fig", "cherry", "kiwi", "apple"};
  for (int i = 1; i < (int)w.size(); i++) {
    string held = w[i];
    int gap = i;
    while (gap > 0 && w[gap - 1].size() > held.size()) { w[gap] = w[gap - 1]; gap--; }
    w[gap] = held;
  }
  for (auto& s : w) cout << s << " ";
}
