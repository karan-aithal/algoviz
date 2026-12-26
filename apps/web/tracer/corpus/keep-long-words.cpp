// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string w[] = {"a", "tree", "of", "green", "is", "nice"};
  int keep = 0;
  for (int i = 0; i < 6; ++i) {
    if (w[i].length() < 3) continue;
    if (i != keep) w[keep] = w[i];
    ++keep;
  }
  for (int i = 0; i < keep; i++) cout << w[i] << ' ';
}
