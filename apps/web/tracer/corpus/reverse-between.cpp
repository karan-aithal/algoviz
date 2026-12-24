// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int v, ListNode* n = nullptr) : val(v), next(n) {} };
int main() {
  ListNode* head = new ListNode(1, new ListNode(2, new ListNode(3, new ListNode(4, new ListNode(5)))));
  int m = 2, n = 4;
  ListNode dummy(0, head);
  ListNode* before = &dummy;
  for (int i = 1; i < m; i++) before = before->next;
  ListNode* cur = before->next;
  for (int i = 0; i < n - m; i++) {
    ListNode* moved = cur->next;
    cur->next = moved->next;
    moved->next = before->next;
    before->next = moved;
  }
  for (ListNode* p = dummy.next; p; p = p->next) cout << p->val << " ";
}
