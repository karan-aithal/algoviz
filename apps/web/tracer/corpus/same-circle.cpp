// expect: union-find
#include <bits/stdc++.h>
using namespace std;
struct Person { string name; Person* boss; };
Person* top(Person* p) { return p->boss == p ? p : p->boss = top(p->boss); }
int main() {
  vector<Person> all = {{"a", 0}, {"b", 0}, {"c", 0}, {"d", 0}, {"e", 0}};
  for (auto& p : all) p.boss = &p;
  auto join = [&](int x, int y) { top(&all[x])->boss = top(&all[y]); };
  join(0, 1); join(2, 3); join(1, 3);
  cout << (top(&all[0]) == top(&all[2])) << (top(&all[4]) == top(&all[0]));
}
