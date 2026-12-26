// expect: dfs
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Worker { string name; vector<Worker*> team; int hours; };
int total(const Worker* w) {
  int sum = w->hours;
  for (const Worker* t : w->team) sum += total(t);
  return sum;
}
int main() {
  Worker a{"Ann", {}, 5}, b{"Bo", {}, 7}, c{"Cy", {&a, &b}, 3}, d{"Di", {}, 8}, top{"Ed", {&c, &d}, 2};
  cout << total(&top);
}
