// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
struct Book { string name; int year; };
int main() {
  Book shelf[] = {{"C", 1999}, {"A", 2010}, {"E", 1950}, {"B", 1987}, {"D", 2003}};
  int n = 5;
  for (int i = 0; i + 1 < n; i++) {
    int oldest = i;
    for (int j = i + 1; j < n; j++) if (shelf[j].year < shelf[oldest].year) oldest = j;
    if (oldest != i) { Book b = shelf[i]; shelf[i] = shelf[oldest]; shelf[oldest] = b; }
  }
  for (auto& b : shelf) cout << b.year << " ";
}
