// expect: dijkstra
#include <bits/stdc++.h>
using namespace std;
struct Leg { string to; double cost; };
int main() {
  map<string, vector<Leg>> legs = {{"OSL", {{"LHR", 90}, {"CPH", 40}}}, {"CPH", {{"LHR", 35}, {"JFK", 300}}}, {"LHR", {{"JFK", 210}}}, {"JFK", {}}};
  map<string, double> paid;
  using P = pair<double, string>;
  priority_queue<P, vector<P>, greater<P>> q;
  q.push({0, "OSL"});
  while (!q.empty()) {
    P top = q.top(); q.pop();
    if (paid.count(top.second)) continue;
    paid[top.second] = top.first;
    for (Leg& l : legs[top.second]) if (!paid.count(l.to)) q.push({top.first + l.cost, l.to});
  }
  cout << paid["JFK"];
}
