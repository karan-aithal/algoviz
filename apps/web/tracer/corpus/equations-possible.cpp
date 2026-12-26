// expect: union-find
#include <bits/stdc++.h>
using namespace std;
char up[26];
char lead(char c) { return up[c - 'a'] == c ? c : up[c - 'a'] = lead(up[c - 'a']); }
int main() {
  for (int i = 0; i < 26; i++) up[i] = 'a' + i;
  vector<string> eq = {"a==b", "b==c", "d==e", "a!=e", "c==f"};
  for (auto& s : eq) if (s[1] == '=') up[lead(s[0]) - 'a'] = lead(s[3]);
  bool ok = true;
  for (auto& s : eq) if (s[1] == '!' && lead(s[0]) == lead(s[3])) ok = false;
  cout << ok;
}
