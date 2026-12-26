// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int firstNotBelow(const vector<int>& a, int x) {
  int from = 0, count = a.size();
  while (count > 0) {
    int half = count / 2;
    if (a[from + half] < x) { from += half + 1; count -= half + 1; }
    else count = half;
  }
  return from;
}
int main() {
  vector<int> a = {1, 3, 3, 5, 5, 5, 8, 9, 12};
  cout << firstNotBelow(a, 5) << " " << firstNotBelow(a, 6) - 1;
}
