// expect: bellman-ford
#include <bits/stdc++.h>
using namespace std;
int main() {
  struct Leg { string a, b; int price; };
  vector<Leg> legs = {{"A", "B", 100}, {"B", "C", 100}, {"A", "C", 500}, {"C", "D", -50}};
  map<string, double> cost = {{"A", 0}, {"B", 1e9}, {"C", 1e9}, {"D", 1e9}};
  bool better = true;
  while (better) {
    better = false;
    for (auto& l : legs)
      if (cost[l.a] + l.price < cost[l.b]) { cost[l.b] = cost[l.a] + l.price; better = true; }
  }
  for (auto& [c, p] : cost) cout << c << p << " ";
}
