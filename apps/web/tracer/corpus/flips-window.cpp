// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int longest(string answers, int k, char c) {
  int bad = 0, from = 0, best = 0;
  for (int to = 0; to < (int)answers.size(); ++to) {
    bad += answers[to] != c;
    while (bad > k) bad -= answers[from++] != c;
    best = max(best, to - from + 1);
  }
  return best;
}
int main() { cout << max(longest("TTFFTFTT", 1, 'T'), longest("TTFFTFTT", 1, 'F')); }
