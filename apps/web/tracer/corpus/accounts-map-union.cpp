// expect: union-find
#include <bits/stdc++.h>
using namespace std;
map<string, string> boss;
string head(string s) { return boss[s] == s ? s : boss[s] = head(boss[s]); }
int main() {
  for (string s : {"a", "b", "c", "d", "e"}) boss[s] = s;
  vector<pair<string, string>> same = {{"a", "b"}, {"c", "d"}, {"b", "d"}};
  for (auto& [x, y] : same) boss[head(x)] = head(y);
  cout << (head("a") == head("c")) << (head("a") == head("e"));
}
