// expect: segment-tree
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 1, 4, 1, 5, 9, 2, 6};
  int n = a.size();
  vector<int> s(2 * n);
  copy(a.begin(), a.end(), s.begin() + n);
  for (int i = n - 1; i; --i) s[i] = s[2 * i] + s[2 * i + 1];
  auto set = [&](int p, int v) { for (s[p += n] = v; p > 1; p /= 2) s[p / 2] = s[p] + s[p ^ 1]; };
  auto sum = [&](int l, int r) {
    int t = 0;
    for (l += n, r += n; l < r; l /= 2, r /= 2) {
      if (l & 1) t += s[l++];
      if (r & 1) t += s[--r];
    }
    return t;
  };
  cout << sum(2, 6) << " ";
  set(3, 10);
  cout << sum(2, 6);
}
