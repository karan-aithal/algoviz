// expect: sorting:Selection sort
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
struct P { string name; int age; };
void order(P* people, int n) {
  for (int i = 0; i + 1 < n; i++) {
    int young = i;
    for (int j = n - 1; j > i; j--) if (people[j].age < people[young].age) young = j;
    P t = people[i]; people[i] = people[young]; people[young] = t;
  }
}
int main() {
  P p[] = {{"Al", 41}, {"Bo", 23}, {"Cy", 35}, {"Di", 19}, {"Ed", 30}};
  order(p, 5);
  for (auto& x : p) cout << x.name << " ";
}
