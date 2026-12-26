// expect: monotonic-stack
// allow: frequency,hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "cbacdcbc", out;
  map<char, int> left;
  for (char c : s) left[c]++;
  for (char c : s) {
    left[c]--;
    if (out.find(c) != string::npos) continue;
    while (!out.empty() && out.back() > c && left[out.back()] > 0) out.pop_back();
    out += c;
  }
  cout << out;
}
