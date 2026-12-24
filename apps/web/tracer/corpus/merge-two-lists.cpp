// expect: two-pointers
// allow: 
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; };
int main() {
  ListNode c{5, nullptr}, b{3, &c}, a{1, &b};
  ListNode z{6, nullptr}, y{4, &z}, x{2, &y};
  ListNode *p = &a, *q = &x;
  ListNode head{0, nullptr};
  ListNode* tail = &head;
  while (p && q) {
    if (p->val <= q->val) {
      tail->next = p;
      p = p->next;
    } else {
      tail->next = q;
      q = q->next;
    }
    tail = tail->next;
  }
  tail->next = p ? p : q;
  cout << head.next->val;
}
