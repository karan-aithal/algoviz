// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; };
int main() {
  ListNode e{5, nullptr}, d{4, &e}, c{3, &d}, b{2, &c}, a{1, &b};
  ListNode dummy{0, &a};
  ListNode *fast = &dummy, *slow = &dummy;
  for (int i = 0; i < 2; i++) fast = fast->next;
  while (fast->next) {
    fast = fast->next;
    slow = slow->next;
  }
  slow->next = slow->next->next;
  for (ListNode* p = dummy.next; p; p = p->next) cout << p->val << " ";
}
