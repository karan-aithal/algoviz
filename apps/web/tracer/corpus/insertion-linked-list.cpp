// expect: sorting:Insertion sort
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; };
ListNode* insertionSortList(ListNode* head) {
  ListNode dummy{INT_MIN, nullptr};
  while (head) {
    ListNode* next = head->next;
    ListNode* p = &dummy;
    while (p->next && p->next->val < head->val) p = p->next;
    head->next = p->next;
    p->next = head;
    head = next;
  }
  return dummy.next;
}
int main() {
  ListNode d{3, 0}, c{1, &d}, b{2, &c}, a{4, &b};
  for (ListNode* p = insertionSortList(&a); p; p = p->next) cout << p->val << " ";
}
