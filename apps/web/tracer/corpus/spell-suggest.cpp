// expect: trie
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct T { unique_ptr<T> kid[26]; bool word = false; };
void show(const T* t, string so) {
  if (t->word) cout << so << ' ';
  for (int i = 0; i < 26; i++) if (t->kid[i]) show(t->kid[i].get(), so + char('a' + i));
}
int main() {
  T root;
  for (string w : {"car", "cat", "dog"}) {
    T* t = &root;
    for (char c : w) {
      auto& k = t->kid[c - 'a'];
      if (!k) k = make_unique<T>();
      t = k.get();
    }
    t->word = true;
  }
  show(root.kid[2].get(), "c");
}
