// expect: hash-lookup
// allow: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> bits = {0, 1, 1, 0, 1, 1, 1, 0};
  unordered_map<int, int> firstAt{{0, -1}};
  int balance = 0, best = 0;
  for (int i = 0; i < (int)bits.size(); i++) {
    balance += bits[i] ? 1 : -1;
    auto [it, fresh] = firstAt.try_emplace(balance, i);
    if (!fresh) best = max(best, i - it->second);
  }
  cout << best;
}
