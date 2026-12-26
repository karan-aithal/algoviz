// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct Item { int v; Item* next; };
int main() {
  Item d{4, nullptr}, c{3, &d}, b{2, &c}, a{1, &b};
  d.next = &b;
  Item *tortoise = &a, *hare = &a;
  do { tortoise = tortoise->next; hare = hare->next->next; } while (tortoise != hare);
  tortoise = &a;
  while (tortoise != hare) { tortoise = tortoise->next; hare = hare->next; }
  cout << hare->v;
}
