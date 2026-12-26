// expect: 
// allow: fast-slow,two-pointers
#include <bits/stdc++.h>
using namespace std;
struct N { int v; N* next; };
int main() {
  N* head = nullptr;
  for (int v : {5, 4, 3, 2, 1}) head = new N{v, head};
  int len = 1, k = 7;
  N* tail = head;
  while (tail->next) { tail = tail->next; len++; }
  tail->next = head;
  for (int i = 0; i < len - k % len; i++) tail = tail->next;
  head = tail->next;
  tail->next = nullptr;
  for (N* p = head; p; p = p->next) cout << p->v << " ";
}
