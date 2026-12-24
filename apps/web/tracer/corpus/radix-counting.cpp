// expect: sorting:Radix sort
// allow: prefix-sum,frequency
#include <bits/stdc++.h>
using namespace std;
void pass(vector<int>& a, int e) {
  vector<int> out(a.size());
  int cnt[10] = {0};
  for (int x : a) cnt[(x / e) % 10]++;
  for (int i = 1; i < 10; i++) cnt[i] += cnt[i - 1];
  for (int i = a.size() - 1; i >= 0; i--) {
    out[--cnt[(a[i] / e) % 10]] = a[i];
  }
  a = out;
}
int main() {
  vector<int> a = {329, 457, 657, 839, 436, 720, 355};
  for (int e = 1; e <= 100; e *= 10) pass(a, e);
  for (int x : a) cout << x << " ";
}
