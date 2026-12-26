// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* next; };
int main() {
  Node* head = nullptr;
  for (int i = 5; i > 0; i--) head = new Node{i, head};
  stack<Node*> s;
  for (Node* p = head; p; p = p->next) s.push(p);
  head = s.top(); s.pop();
  Node* at = head;
  while (!s.empty()) { at->next = s.top(); s.pop(); at = at->next; }
  at->next = nullptr;
  for (Node* p = head; p; p = p->next) cout << p->v;
}
