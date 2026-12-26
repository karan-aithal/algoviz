// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {0, 1, 0, 3, 12, 0, 5};
  auto put = v.begin();
  for (auto get = v.begin(); get != v.end(); ++get)
    if (*get) iter_swap(put++, get);
  for (int x : v) cout << x << ' ';
}
