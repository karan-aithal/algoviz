// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
struct Person { string name; int age; };
void order(vector<Person>& p) {
  for (size_t i = 0; i + 1 < p.size(); i++) {
    size_t young = i;
    for (size_t j = i + 1; j < p.size(); j++)
      if (p[j].age < p[young].age) young = j;
    if (young != i) swap(p[i], p[young]);
  }
}
int main() {
  vector<Person> p = {{"ann", 41}, {"bob", 23}, {"cy", 35}, {"di", 19}, {"ed", 30}};
  order(p);
  for (auto& x : p) cout << x.name << ' ';
}
