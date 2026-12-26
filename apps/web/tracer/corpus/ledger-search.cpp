// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
struct Entry { int day; double sum; };
int locate(const Entry* first, int count, int day) {
  int base = 0;
  while (count > 0) {
    int half = count / 2;
    if (first[base + half].day < day) { base += half + 1; count -= half + 1; }
    else count = half;
  }
  return base;
}
int main() {
  Entry book[7] = {{1, 5.5}, {4, 2}, {9, 3}, {12, 8}, {20, 1}, {21, 4}, {30, 6}};
  cout << locate(book, 7, 12) << " " << locate(book, 7, 22);
}
