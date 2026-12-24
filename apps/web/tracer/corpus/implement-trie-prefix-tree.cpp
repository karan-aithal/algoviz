// expect: trie
#include <bits/stdc++.h>
using namespace std;
struct Trie { Trie* child[26] = {}; bool end = false; };
void insert(Trie* root, string word) {
  Trie* node = root;
  for (char ch : word) {
    if (!node->child[ch - 'a']) node->child[ch - 'a'] = new Trie();
    node = node->child[ch - 'a'];
  }
  node->end = true;
}
bool search(Trie* root, string word) {
  Trie* node = root;
  for (char ch : word) {
    node = node->child[ch - 'a'];
    if (!node) return false;
  }
  return node->end;
}
int main() {
  Trie* root = new Trie();
  insert(root, "apple");
  cout << search(root, "apple") << search(root, "app");
  insert(root, "app");
  cout << search(root, "app");
}
