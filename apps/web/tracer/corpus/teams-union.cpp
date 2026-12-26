// expect: union-find
#include <bits/stdc++.h>
using namespace std;
class Teams {
  map<string, string> lead;
public:
  string of(string p) {
    if (!lead.count(p)) lead[p] = p;
    return lead[p] == p ? p : lead[p] = of(lead[p]);
  }
  void merge(string a, string b) { lead[of(a)] = of(b); }
};
int main() {
  Teams t;
  t.merge("ann", "bob"); t.merge("cid", "dee"); t.merge("bob", "dee"); t.merge("eve", "fox");
  cout << (t.of("ann") == t.of("cid")) << (t.of("ann") == t.of("eve"));
}
