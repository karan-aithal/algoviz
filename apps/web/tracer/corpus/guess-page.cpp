// expect: binary-search
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
int openAt(const vector<string>& pages, const string& word, int l, int r) {
  if (l > r) return -1;
  int m = (l + r) >> 1, c = word.compare(pages[m]);
  return c == 0 ? m : c < 0 ? openAt(pages, word, l, m - 1) : openAt(pages, word, m + 1, r);
}
int main() {
  vector<string> pages = {"ant", "bee", "cat", "dog", "eel", "fox", "gnu"};
  cout << openAt(pages, "fox", 0, 6) << openAt(pages, "cow", 0, 6);
}
