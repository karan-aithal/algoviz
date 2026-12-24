// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int x) : val(x), next(nullptr) {} };
ListNode* rev(ListNode* h) {
  if (!h || !h->next) return h;
  ListNode* t = rev(h->next);
  h->next->next = h;
  h->next = nullptr;
  return t;
}
int main() {
  ListNode* a = new ListNode(1);
  a->next = new ListNode(2);
  a->next->next = new ListNode(3);
  a->next->next->next = new ListNode(4);
  ListNode* h = rev(a);
  while (h) {
    cout << h->val;
    h = h->next;
  }
}
