// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = to_string(1234321);
  bool ok = true;
  for (auto a = s.begin(), b = s.end() - 1; a < b; a++, b--)
    if (*a != *b) { ok = false; break; }
  cout << ok;
}
