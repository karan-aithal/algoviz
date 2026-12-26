// expect: rolling-hash
#include <bits/stdc++.h>
using namespace std;
int main() {
  string text = "ababcabcab", want = "abcab";
  const long long B = 131, M = 1000000007;
  long long h = 0, w = 0, p = 1;
  int m = want.size();
  for (int i = 0; i < m; i++) {
    h = (h * B + text[i]) % M;
    w = (w * B + want[i]) % M;
    if (i) p = p * B % M;
  }
  for (int i = 0; ; i++) {
    if (h == w && text.substr(i, m) == want) cout << i << " ";
    if (i + m >= (int)text.size()) break;
    h = ((h - text[i] * p % M + M) * B + text[i + m]) % M;
  }
}
