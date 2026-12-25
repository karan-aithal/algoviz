// expect: 
// allow: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; };
ListNode* swapPairs(ListNode* head) {
  if (!head || !head->next) return head;
  ListNode* second = head->next;
  head->next = swapPairs(second->next);
  second->next = head;
  return second;
}
int main() {
  ListNode d{4, 0}, c{3, &d}, b{2, &c}, a{1, &b};
  for (ListNode* p = swapPairs(&a); p; p = p->next) cout << p->val;
}
