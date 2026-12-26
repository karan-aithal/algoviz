// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; };
int main() {
  ListNode e{5, 0}, d{4, &e}, c{3, &d}, b{2, &c}, a{1, &b};
  ListNode *one = &a, *two = &a, *before = nullptr;
  while (two && two->next) {
    before = one;
    one = one->next;
    two = two->next->next;
  }
  before->next = one->next;
  for (ListNode* p = &a; p; p = p->next) cout << p->val << " ";
}
