// expect: 
#include <bits/stdc++.h>
using namespace std;
class Todo {
  vector<pair<string, bool>> items;
public:
  void add(string s) { items.push_back({s, false}); }
  void finish(string s) { for (auto& i : items) if (i.first == s) i.second = true; }
  void clear() { items.erase(remove_if(items.begin(), items.end(), [](auto& i) { return i.second; }), items.end()); }
  size_t open() { return items.size(); }
};
int main() { Todo t; t.add("milk"); t.add("bread"); t.add("eggs"); t.finish("bread"); t.clear(); cout << t.open(); }
