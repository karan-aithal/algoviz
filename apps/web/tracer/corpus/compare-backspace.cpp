// expect: 
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
string typed(string s) {
  string out;
  for (char c : s) {
    if (c != '#') out += c;
    else if (!out.empty()) out.pop_back();
  }
  return out;
}
int main() { cout << (typed("ab#c") == typed("ad#c")); }
