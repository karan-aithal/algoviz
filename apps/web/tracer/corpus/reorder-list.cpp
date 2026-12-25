// expect: fast-slow,list-reversal
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* next; };
int main() {
  Node e{5, 0}, d{4, &e}, c{3, &d}, b{2, &c}, a{1, &b};
  Node *slow = &a, *fast = &a;
  while (fast->next && fast->next->next) {
    slow = slow->next;
    fast = fast->next->next;
  }
  Node *prev = nullptr, *cur = slow->next;
  slow->next = nullptr;
  while (cur) {
    Node* after = cur->next;
    cur->next = prev;
    prev = cur;
    cur = after;
  }
  Node* one = &a;
  while (prev) {
    Node *x = one->next, *y = prev->next;
    one->next = prev;
    prev->next = x;
    one = x;
    prev = y;
  }
  for (Node* p = &a; p; p = p->next) cout << p->v << ' ';
}
