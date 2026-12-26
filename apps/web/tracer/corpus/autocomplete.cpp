// expect: trie
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct Trie {
  Trie* kid[26] = {};
  bool word = false;
  void add(const char* s) {
    if (!*s) { word = true; return; }
    int i = *s - 'a';
    if (!kid[i]) kid[i] = new Trie;
    kid[i]->add(s + 1);
  }
  void list(string so) {
    if (word) cout << so << " ";
    for (int i = 0; i < 26; i++) if (kid[i]) kid[i]->list(so + char('a' + i));
  }
};
int main() {
  Trie t;
  for (const char* w : {"car", "care", "dog", "cart"}) t.add(w);
  t.kid[2]->list("c");
}
