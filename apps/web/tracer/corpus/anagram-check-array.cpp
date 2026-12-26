// expect: frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "listen", b = "silent";
  map<char, int> n;
  for (char c : a) n[c]++;
  for (char c : b) n[c]--;
  cout << all_of(n.begin(), n.end(), [](auto& p) { return p.second == 0; });
}
