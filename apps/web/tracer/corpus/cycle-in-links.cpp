// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct N { int v; N* next = nullptr; };
bool loops(N* h) {
  N *a = h, *b = h;
  do {
    if (!b || !b->next) return false;
    a = a->next;
    b = b->next->next;
  } while (a != b);
  return true;
}
int main() {
  N n[5];
  for (int i = 0; i < 5; i++) { n[i].v = i; if (i < 4) n[i].next = &n[i + 1]; }
  n[4].next = &n[1];
  cout << loops(n);
}
