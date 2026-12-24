// expect: lru-cache
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
class LRU {
  int cap;
  list<pair<int,int>> items;
  unordered_map<int, list<pair<int,int>>::iterator> where;
public:
  LRU(int c) : cap(c) {}
  int get(int k) {
    auto it = where.find(k);
    if (it == where.end()) return -1;
    items.splice(items.begin(), items, it->second);
    return it->second->second;
  }
  void put(int k, int v) {
    if (get(k) != -1) {
      where[k]->second = v;
      return;
    }
    if (items.size() == cap) {
      where.erase(items.back().first);
      items.pop_back();
    }
    items.push_front({k, v});
    where[k] = items.begin();
  }
};
int main() {
  LRU c(2);
  c.put(1, 1);
  c.put(2, 2);
  cout << c.get(1) << " ";
  c.put(3, 3);
  cout << c.get(2) << " ";
  c.put(4, 4);
  cout << c.get(1) << " " << c.get(3) << " " << c.get(4);
}
