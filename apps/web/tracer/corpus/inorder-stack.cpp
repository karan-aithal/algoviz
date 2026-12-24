// expect: dfs
// allow: bst
#include <bits/stdc++.h>
using namespace std;
struct Node {
  int val;
  Node *left, *right;
  Node(int v, Node* l = nullptr, Node* r = nullptr) : val(v), left(l), right(r) {}
};
int main() {
  Node* root = new Node(5, new Node(3, new Node(2), new Node(4)), new Node(8, new Node(7), nullptr));
  stack<Node*> st;
  Node* cur = root;
  while (cur || !st.empty()) {
    while (cur) {
      st.push(cur);
      cur = cur->left;
    }
    cur = st.top();
    st.pop();
    cout << cur->val << " ";
    cur = cur->right;
  }
}
