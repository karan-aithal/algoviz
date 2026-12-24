// expect: 
#include <bits/stdc++.h>
using namespace std;
class Table {
  vector<list<pair<string, int>>> b;
  int h(const string& k) {
    int v = 0;
    for (char c : k) v = (v * 31 + c) % 7;
    return v;
  }
public:
  Table() : b(7) {}
  void put(string k, int v) {
    for (auto& p : b[h(k)]) if (p.first == k) { p.second = v; return; }
    b[h(k)].push_back({k, v});
  }
  int get(string k) {
    for (auto& p : b[h(k)]) if (p.first == k) return p.second;
    return -1;
  }
};
int main() {
  Table t;
  t.put("ann", 3);
  t.put("bob", 5);
  t.put("ann", 8);
  cout << t.get("ann") << t.get("bob") << t.get("cy");
}
