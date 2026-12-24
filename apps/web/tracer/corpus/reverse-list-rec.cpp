// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Item { int v; Item* next; };
Item* rev(Item* h) {
  if (!h || !h->next) return h;
  Item* t = rev(h->next);
  h->next->next = h;
  h->next = nullptr;
  return t;
}
int main() {
  Item d{4, nullptr}, c{3, &d}, b{2, &c}, a{1, &b};
  Item* h = rev(&a);
  while (h) {
    cout << h->v << " ";
    h = h->next;
  }
}
