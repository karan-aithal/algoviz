// expect: 
#include <bits/stdc++.h>
using namespace std;
struct L { int d; L* next; L(int x, L* n = nullptr) : d(x), next(n) {} };
int main() {
  L* a = new L(2, new L(4, new L(3)));
  L* b = new L(5, new L(6, new L(4)));
  L dummy(0);
  L* t = &dummy;
  int carry = 0;
  while (a || b || carry) {
    int s = carry + (a ? a->d : 0) + (b ? b->d : 0);
    carry = s / 10;
    t->next = new L(s % 10);
    t = t->next;
    if (a) a = a->next;
    if (b) b = b->next;
  }
  for (L* p = dummy.next; p; p = p->next) cout << p->d;
}
