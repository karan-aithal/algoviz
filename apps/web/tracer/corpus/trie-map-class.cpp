// expect: trie
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
class Trie {
  struct Node { map<char, Node*> next; bool end = false; };
  Node* root = new Node;
public:
  void insert(const string& w) {
    Node* n = root;
    for (char c : w) {
      if (!n->next[c]) n->next[c] = new Node;
      n = n->next[c];
    }
    n->end = true;
  }
  bool search(const string& w) {
    Node* n = root;
    for (char c : w) {
      auto it = n->next.find(c);
      if (it == n->next.end()) return false;
      n = it->second;
    }
    return n->end;
  }
};
int main() {
  Trie t;
  for (string w : {"car", "cat", "dog"}) t.insert(w);
  cout << t.search("cat") << t.search("ca");
}
