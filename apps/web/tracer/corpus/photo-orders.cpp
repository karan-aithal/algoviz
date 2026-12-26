// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
void arrange(vector<string>& people, size_t at, int& shown) {
  if (at == people.size()) {
    for (auto& p : people) cout << p << ' ';
    cout << '\n';
    shown++;
    return;
  }
  for (size_t i = at; i < people.size(); i++) {
    swap(people[at], people[i]);
    arrange(people, at + 1, shown);
    swap(people[at], people[i]);
  }
}
int main() {
  vector<string> p = {"ann", "bob", "cy"};
  int n = 0;
  arrange(p, 0, n);
  cout << n;
}
