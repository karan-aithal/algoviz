// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<string, int>> players = {{"ann", 31}, {"bob", 12}, {"cid", 45}, {"dee", 27}, {"eve", 39}, {"fox", 8}};
  auto less = [](auto& a, auto& b) { return a.second > b.second; };
  priority_queue<pair<string, int>, vector<pair<string, int>>, decltype(less)> top(less);
  for (auto& p : players) {
    top.push(p);
    if (top.size() > 3) top.pop();
  }
  while (!top.empty()) { cout << top.top().first << " "; top.pop(); }
}
