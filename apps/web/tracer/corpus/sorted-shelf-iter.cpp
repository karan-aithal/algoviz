// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> shelf = {"ant", "bee", "cat", "dog", "eel", "fox", "gnu"};
  auto a = shelf.begin(), b = shelf.end();
  string want = "eel";
  while (a < b) {
    auto m = a + (b - a) / 2;
    if (*m == want) { cout << m - shelf.begin(); break; }
    if (*m < want) a = m + 1; else b = m;
  }
}
