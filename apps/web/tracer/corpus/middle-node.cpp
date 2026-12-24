// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct N { int d; N* next; };
int main() {
  N* h = nullptr;
  for (int i = 7; i > 0; i--) h = new N{i, h};
  N *s = h, *f = h;
  while (f != nullptr && f->next != nullptr) {
    s = s->next;
    f = f->next->next;
  }
  cout << s->d;
}
