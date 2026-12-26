// expect: fast-slow
// allow: list-reversal,two-pointers
#include <bits/stdc++.h>
using namespace std;
struct Node { char c; Node* next; };
int main() {
  Node* head = nullptr;
  for (char c : string("level")) head = new Node{c, head};
  Node *mid = head, *end = head;
  while (end && end->next) { mid = mid->next; end = end->next->next; }
  stack<char> back;
  for (Node* p = mid; p; p = p->next) back.push(p->c);
  bool same = true;
  for (Node* p = head; !back.empty(); p = p->next, back.pop()) same &= p->c == back.top();
  cout << same;
}
