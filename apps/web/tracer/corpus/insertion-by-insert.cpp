// expect: sorting:Insertion sort
// allow: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> in = {6, 2, 9, 4, 1, 7}, out;
  for (int x : in) {
    auto it = out.begin();
    while (it != out.end() && *it < x) ++it;
    out.insert(it, x);
  }
  for (int x : out) cout << x << ' ';
}
