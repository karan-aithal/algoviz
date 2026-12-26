// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int atMost(const vector<int>& a, int k) {
  int from = 0, odd = 0, total = 0;
  for (int to = 0; to < (int)a.size(); ++to) {
    odd += a[to] % 2;
    while (odd > k) odd -= a[from++] % 2;
    total += to - from + 1;
  }
  return total;
}
int main() {
  vector<int> a = {1, 1, 2, 1, 1, 2, 3};
  cout << atMost(a, 3) - atMost(a, 2);
}
