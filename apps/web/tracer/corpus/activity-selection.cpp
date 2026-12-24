// expect: interval-scheduling
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<int,int>> acts = {{1, 4}, {3, 5}, {0, 6}, {5, 7}, {8, 9}, {5, 9}};
  sort(acts.begin(), acts.end(), [](auto& a, auto& b) { return a.second < b.second; });
  int last = -1, count = 0;
  for (auto& a : acts) {
    if (a.first >= last) {
      count++;
      last = a.second;
    }
  }
  cout << count;
}
