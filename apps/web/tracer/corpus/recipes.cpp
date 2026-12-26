// expect: topological-sort
// allow: bfs,hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, vector<string>> needs = {{"bread", {"yeast", "flour"}}, {"sandwich", {"bread", "meat"}}, {"burger", {"sandwich", "meat", "bread"}}};
  map<string, vector<string>> usedIn;
  map<string, int> missing;
  for (auto& [dish, parts] : needs) for (auto& p : parts) { usedIn[p].push_back(dish); missing[dish]++; }
  queue<string> have;
  for (string s : {"yeast", "flour", "meat"}) have.push(s);
  while (!have.empty()) {
    string x = have.front(); have.pop();
    if (needs.count(x)) cout << x << " ";
    for (auto& dish : usedIn[x]) if (--missing[dish] == 0) have.push(dish);
  }
}
