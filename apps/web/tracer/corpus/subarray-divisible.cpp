// expect: prefix-sum
// allow: hash-lookup,frequency
#include <bits/stdc++.h>
using namespace std;
int subarraysDivByK(vector<int>& a, int k) {
  vector<int> cnt(k, 0);
  cnt[0] = 1;
  int prefix = 0, ans = 0;
  for (int x : a) {
    prefix = ((prefix + x) % k + k) % k;
    ans += cnt[prefix]++;
  }
  return ans;
}
int main() {
  vector<int> a = {4, 5, 0, -2, -3, 1};
  cout << subarraysDivByK(a, 5);
}
