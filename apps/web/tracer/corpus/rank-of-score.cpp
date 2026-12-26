// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
template <class T> int place(const vector<T>& v, const T& x, int from, int to) {
  if (from > to) return from;
  int m = midpoint(from, to);
  return v[m] > x ? place(v, x, m + 1, to) : place(v, x, from, m - 1);
}
int main() {
  vector<int> board = {100, 90, 80, 75, 60, 40, 20};
  cout << place(board, 77, 0, 6) + 1;
}
