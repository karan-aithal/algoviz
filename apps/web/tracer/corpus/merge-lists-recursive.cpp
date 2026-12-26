// expect: two-pointers
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; };
ListNode* zip(ListNode* a, ListNode* b) {
  if (!a) return b;
  if (!b) return a;
  if (a->val <= b->val) { a->next = zip(a->next, b); return a; }
  b->next = zip(a, b->next);
  return b;
}
int main() {
  ListNode a3{8, 0}, a2{4, &a3}, a1{1, &a2}, b3{9, 0}, b2{5, &b3}, b1{2, &b2};
  for (ListNode* p = zip(&a1, &b1); p; p = p->next) cout << p->val << " ";
}
