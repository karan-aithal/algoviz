// expect: top-k,frequency
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> nums = {1, 1, 1, 2, 2, 3, 4, 4, 4, 4};
  unordered_map<int, int> times;
  for (int n : nums) ++times[n];
  auto rarer = [](pair<int, int>& a, pair<int, int>& b) { return a.second > b.second; };
  priority_queue<pair<int, int>, vector<pair<int, int>>, decltype(rarer)> best(rarer);
  for (auto& t : times) {
    best.push(t);
    if (best.size() > 2) best.pop();
  }
  while (!best.empty()) { cout << best.top().first << " "; best.pop(); }
}
