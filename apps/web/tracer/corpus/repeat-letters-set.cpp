// expect: sliding-window
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "abcabcbbde";
  set<char> inside;
  auto tail = s.begin();
  size_t best = 0;
  for (auto head = s.begin(); head != s.end(); ++head) {
    while (inside.count(*head)) inside.erase(*tail++);
    inside.insert(*head);
    best = max(best, inside.size());
  }
  cout << best;
}
