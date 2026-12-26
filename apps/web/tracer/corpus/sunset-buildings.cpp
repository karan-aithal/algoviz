// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<string, int>> b = {{"a", 3}, {"b", 5}, {"c", 4}, {"d", 4}, {"e", 2}, {"f", 1}};
  vector<pair<string, int>> sees;
  for (auto& x : b) {
    while (!sees.empty() && sees.back().second <= x.second) sees.pop_back();
    sees.push_back(x);
  }
  for (auto& [n, h] : sees) cout << n;
}
