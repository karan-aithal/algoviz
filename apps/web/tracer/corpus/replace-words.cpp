// expect: trie
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Node { vector<Node*> kids = vector<Node*>(26); string word; };
int main() {
  Node* top = new Node();
  for (string w : {"cat", "bat", "rat"}) {
    Node* at = top;
    for (char c : w) {
      if (at->kids[c - 'a'] == nullptr) at->kids[c - 'a'] = new Node();
      at = at->kids[c - 'a'];
    }
    at->word = w;
  }
  stringstream text("the cattle was rattled");
  string w;
  while (text >> w) {
    Node* at = top;
    for (char c : w) {
      at = at->kids[c - 'a'];
      if (!at || !at->word.empty()) break;
    }
    cout << (at && !at->word.empty() ? at->word : w) << " ";
  }
}
