// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
string removeKdigits(string num, int k) {
  string res;
  for (char c : num) {
    while (k > 0 && !res.empty() && res.back() > c) {
      res.pop_back();
      k--;
    }
    res.push_back(c);
  }
  res.resize(res.size() - k);
  return res;
}
int main() { cout << removeKdigits("1432219", 3); }
