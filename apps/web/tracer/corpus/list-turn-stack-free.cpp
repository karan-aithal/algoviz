// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
class Chain {
  struct Link { int v; Link* to; };
  Link* first = nullptr;
public:
  void add(int v) { first = new Link{v, first}; }
  void turn() {
    Link *before = nullptr, *here = first;
    while (here != nullptr) {
      Link* after = here->to;
      here->to = before;
      before = here;
      here = after;
    }
    first = before;
  }
  void show() { for (Link* l = first; l; l = l->to) cout << l->v; }
};
int main() {
  Chain c;
  for (int i = 1; i <= 4; i++) c.add(i);
  c.turn();
  c.show();
}
