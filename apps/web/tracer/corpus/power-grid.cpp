// expect: kruskal,union-find
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
struct Line { char a, b; int km; };
char head[128];
char boss(char c) { return head[c] == c ? c : boss(head[c]); }
int main() {
  Line lines[] = {{'A', 'B', 6}, {'B', 'C', 2}, {'A', 'C', 5}, {'C', 'D', 3}, {'B', 'D', 8}};
  sort(lines, lines + 5, [](const Line& x, const Line& y) { return x.km < y.km; });
  for (char c = 'A'; c <= 'D'; c++) head[c] = c;
  int km = 0;
  for (Line& l : lines) {
    char x = boss(l.a), y = boss(l.b);
    if (x == y) continue;
    head[x] = y;
    km += l.km;
  }
  cout << km;
}
