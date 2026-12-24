// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {1, 2, 4, 6, 7, 9}, b = {2, 3, 4, 7, 8};
  vector<int> both;
  size_t i = 0, j = 0;
  while (i < a.size() && j < b.size()) {
    if (a[i] < b[j]) i++;
    else if (b[j] < a[i]) j++;
    else {
      both.push_back(a[i]);
      i++;
      j++;
    }
  }
  for (int x : both) cout << x << " ";
}
