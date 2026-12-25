// expect: euler-path
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, priority_queue<string, vector<string>, greater<string>>> flights;
  vector<pair<string, string>> tickets = {{"JFK", "SFO"}, {"JFK", "ATL"}, {"SFO", "ATL"}, {"ATL", "JFK"}, {"ATL", "SFO"}};
  for (auto& t : tickets) flights[t.first].push(t.second);
  vector<string> route;
  stack<string> way;
  way.push("JFK");
  while (!way.empty()) {
    string at = way.top();
    if (flights[at].empty()) {
      route.push_back(at);
      way.pop();
    } else {
      way.push(flights[at].top());
      flights[at].pop();
    }
  }
  reverse(route.begin(), route.end());
  for (auto& r : route) cout << r << " ";
}
