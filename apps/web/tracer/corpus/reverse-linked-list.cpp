// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };
int main() {
  ListNode* head = nullptr;
  for (int v = 5; v >= 1; v--) { ListNode* n = new ListNode(v); n->next = head; head = n; }
  ListNode* prev = nullptr;
  ListNode* curr = head;
  while (curr) {
    ListNode* next = curr->next;
    curr->next = prev;
    prev = curr;
    curr = next;
  }
  cout << prev->val;
}
