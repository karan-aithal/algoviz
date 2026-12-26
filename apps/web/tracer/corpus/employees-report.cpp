// expect: 
// allow: frequency,hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Employee { string name, team; int pay; };
int main() {
  vector<Employee> all = {{"Ann", "dev", 90}, {"Bo", "ops", 70}, {"Cy", "dev", 80}, {"Di", "hr", 60}};
  map<string, int> total;
  for (auto& e : all) total[e.team] += e.pay;
  for (auto& [team, pay] : total) cout << team << "=" << pay << " ";
}
