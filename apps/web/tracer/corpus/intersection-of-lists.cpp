// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; };
ListNode* meet(ListNode* headA, ListNode* headB) {
  ListNode *a = headA, *b = headB;
  while (a != b) {
    a = a ? a->next : headB;
    b = b ? b->next : headA;
  }
  return a;
}
int main() {
  ListNode z{9, 0}, y{8, &z}, a2{2, &y}, a1{1, &a2}, b1{5, &y};
  cout << meet(&a1, &b1)->val;
}
