// expect: fast-slow,list-reversal
#include <bits/stdc++.h>
using namespace std;
struct N { int v; N* next; };
int main() {
  N* head = nullptr;
  for (int x : {1, 2, 3, 2, 1}) head = new N{x, head};
  N *slow = head, *fast = head;
  while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
  }
  N* prev = nullptr;
  while (slow) {
    N* t = slow->next;
    slow->next = prev;
    prev = slow;
    slow = t;
  }
  bool same = true;
  for (N *a = head, *b = prev; b; a = a->next, b = b->next) same &= a->v == b->v;
  cout << same;
}
