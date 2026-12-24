// expect: rolling-hash
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "abcabcab";
  const long long B = 31, M = 1000000007;
  int n = s.size();
  vector<long long> h(n + 1), pw(n + 1, 1);
  for (int i = 0; i < n; i++) {
    h[i + 1] = (h[i] * B + s[i]) % M;
    pw[i + 1] = pw[i] * B % M;
  }
  auto get = [&](int l, int r) {
    return ((h[r] - h[l] * pw[r - l]) % M + M) % M;
  };
  int same = 0;
  for (int i = 0; i + 3 <= n; i++) {
    if (get(i, i + 3) == get(0, 3)) same++;
  }
  cout << same;
}
