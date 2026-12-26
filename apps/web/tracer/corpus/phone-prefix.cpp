// expect: trie
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Dial {
  map<char, Dial> next;
  int users = 0;
  void add(const string& n) {
    Dial* d = this;
    for (char c : n) { d = &d->next[c]; d->users++; }
  }
  int with(const string& p) {
    Dial* d = this;
    for (char c : p) { auto it = d->next.find(c); if (it == d->next.end()) return 0; d = &it->second; }
    return d->users;
  }
};
int main() {
  Dial root;
  for (auto n : {"0701", "0702", "0800"}) root.add(n);
  cout << root.with("07") << root.with("09");
}
