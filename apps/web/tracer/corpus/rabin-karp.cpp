// expect: rolling-hash
#include <bits/stdc++.h>
using namespace std;
int main() {
  string text = "GEEKS FOR GEEKS", pat = "GEEK";
  const int d = 256, q = 101;
  int m = pat.size(), n = text.size(), p = 0, t = 0, h = 1;
  for (int i = 0; i < m - 1; i++) h = h * d % q;
  for (int i = 0; i < m; i++) {
    p = (d * p + pat[i]) % q;
    t = (d * t + text[i]) % q;
  }
  for (int i = 0; i <= n - m; i++) {
    if (p == t && text.substr(i, m) == pat) cout << i << " ";
    if (i < n - m) {
      t = (d * (t - text[i] * h) + text[i + m]) % q;
      if (t < 0) t += q;
    }
  }
}
