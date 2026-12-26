// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<string, int>> marks = {{"ed", 61}, {"flo", 90}, {"gus", 72}, {"hal", 85}, {"ivy", 97}, {"jo", 40}};
  auto low = [](auto& a, auto& b) { return a.second > b.second; };
  vector<pair<string, int>> podium;
  for (auto& m : marks) {
    podium.push_back(m);
    push_heap(podium.begin(), podium.end(), low);
    if (podium.size() > 3) { pop_heap(podium.begin(), podium.end(), low); podium.pop_back(); }
  }
  for (auto& [n, s] : podium) cout << n << ' ';
}
