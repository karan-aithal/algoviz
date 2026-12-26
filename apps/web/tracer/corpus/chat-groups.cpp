// expect: union-find
#include <bits/stdc++.h>
using namespace std;
class Groups {
  unordered_map<string, string> lead;
public:
  string of(const string& n) {
    auto it = lead.find(n);
    if (it == lead.end()) return lead[n] = n;
    if (it->second == n) return n;
    return it->second = of(it->second);
  }
  void join(const string& a, const string& b) { lead[of(a)] = of(b); }
};
int main() {
  Groups g;
  g.join("ann", "bob"); g.join("cid", "dee"); g.join("bob", "dee"); g.join("eve", "fay");
  cout << (g.of("ann") == g.of("cid")) << (g.of("eve") == g.of("ann"));
}
