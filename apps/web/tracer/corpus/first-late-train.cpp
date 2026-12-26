// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
struct Train { int no; bool late; };
int main() {
  array<Train, 7> t = {{{1, false}, {2, false}, {3, false}, {4, false}, {5, true}, {6, true}, {7, true}}};
  size_t from = 0, count = t.size();
  while (count > 0) {
    size_t half = count / 2;
    if (!t[from + half].late) { from += half + 1; count -= half + 1; }
    else count = half;
  }
  cout << t[from].no;
}
