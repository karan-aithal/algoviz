// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool can(const vector<int>& a, int parts, long cap) {
  long sum = 0;
  int used = 1;
  for (int x : a) {
    if (sum + x > cap) { used++; sum = 0; }
    sum += x;
  }
  return used <= parts;
}
int main() {
  vector<int> a = {7, 2, 5, 10, 8};
  long l = *max_element(a.begin(), a.end()), r = accumulate(a.begin(), a.end(), 0L);
  while (l < r) {
    long m = l + r >> 1;
    can(a, 2, m) ? r = m : l = m + 1;
  }
  cout << l;
}
