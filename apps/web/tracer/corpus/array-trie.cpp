// expect: trie
#include <bits/stdc++.h>
using namespace std;
int nxt[40][26], cnt = 1;
bool stops[40];
void add(const string& w) {
  int at = 0;
  for (char c : w) {
    int& to = nxt[at][c - 'a'];
    if (!to) to = cnt++;
    at = to;
  }
  stops[at] = true;
}
bool has(const string& w) {
  int at = 0;
  for (char c : w) {
    at = nxt[at][c - 'a'];
    if (!at) return false;
  }
  return stops[at];
}
int main() {
  for (string w : {"tea", "ten", "to", "in"}) add(w);
  cout << has("ten") << has("te") << has("inn");
}
