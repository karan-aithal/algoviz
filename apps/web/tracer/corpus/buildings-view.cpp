// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> h = {4, 2, 3, 1, 5, 2, 1};
  vector<int> see;
  for (int i = 0; i < (int)h.size(); ++i) {
    while (!see.empty() && h[see.back()] <= h[i]) see.pop_back();
    see.push_back(i);
  }
  for (int i : see) cout << i << " ";
}
