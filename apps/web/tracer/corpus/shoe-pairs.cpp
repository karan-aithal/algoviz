// expect: two-pointers
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
int main() {
  multiset<int> sizes = {4, 7, 1, 9, 5, 3};
  int want = 10, pairs = 0;
  auto a = sizes.begin();
  auto b = prev(sizes.end());
  while (a != b && *a <= *b) {
    int s = *a + *b;
    if (s == want) { pairs++; if (++a == b) break; --b; }
    else if (s < want) ++a;
    else --b;
  }
  cout << pairs;
}
