// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Wagon { int id; Wagon* link; };
void flip(Wagon*& first) {
  Wagon* rest = first;
  first = nullptr;
  while (rest) {
    Wagon* w = rest;
    rest = rest->link;
    w->link = first;
    first = w;
  }
}
int main() {
  Wagon w[4] = {{1, w + 1}, {2, w + 2}, {3, w + 3}, {4, nullptr}};
  Wagon* f = w;
  flip(f);
  for (; f; f = f->link) cout << f->id;
}
