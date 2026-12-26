// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> w = {"a", "b", "ba", "bca", "bda", "bdca"};
  map<string, int> chain;
  int best = 0;
  for (auto& s : w) {
    int len = 1;
    for (size_t i = 0; i < s.size(); i++) {
      string t = s.substr(0, i) + s.substr(i + 1);
      auto it = chain.find(t);
      if (it != chain.end()) len = max(len, it->second + 1);
    }
    chain[s] = len;
    best = max(best, len);
  }
  cout << best;
}
