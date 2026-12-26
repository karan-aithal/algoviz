// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Digit { int v; Digit* next; };
Digit* flip(Digit* d) {
  Digit* done = nullptr;
  while (d) {
    Digit* rest = d->next;
    d->next = done;
    done = d;
    d = rest;
  }
  return done;
}
int main() {
  Digit c{9, 0}, b{9, &c}, a{1, &b};
  Digit* r = flip(&a);
  int carry = 1;
  for (Digit* p = r; p && carry; p = p->next) { p->v += carry; carry = p->v / 10; p->v %= 10; }
  for (Digit* p = flip(r); p; p = p->next) cout << p->v;
}
