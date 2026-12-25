// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* next; };
int main() {
  Node e{3, 0}, d{3, &e}, c{2, &d}, b{1, &c}, a{1, &b};
  Node* at = &a;
  while (at && at->next) {
    if (at->v == at->next->v) at->next = at->next->next;
    else at = at->next;
  }
  for (Node* p = &a; p; p = p->next) cout << p->v;
}
