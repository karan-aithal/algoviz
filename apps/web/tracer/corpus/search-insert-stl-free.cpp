// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
template <typename T>
int upperBound(const vector<T>& v, const T& x) {
  int first = 0, count = v.size();
  while (count > 0) {
    int step = count / 2;
    if (!(x < v[first + step])) {
      first += step + 1;
      count -= step + 1;
    } else {
      count = step;
    }
  }
  return first;
}
int main() {
  vector<string> v = {"ant", "bee", "cat", "dog", "eel", "fox"};
  cout << upperBound<string>(v, "cat");
}
