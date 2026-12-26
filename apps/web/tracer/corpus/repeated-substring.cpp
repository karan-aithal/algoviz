// expect: kmp
// allow: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "abcabcabcabc";
  int n = s.size();
  vector<int> border(n);
  for (int i = 1, k = 0; i < n; i++) {
    while (k && s[i] != s[k]) k = border[k - 1];
    if (s[i] == s[k]) k++;
    border[i] = k;
  }
  int unit = n - border[n - 1];
  cout << (n % unit == 0 && unit < n);
}
