// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {11, 12, 15, 18, 2, 5, 6, 8};
  size_t a = 0, b = v.size() - 1;
  while (v[a] > v[b]) {
    size_t c = a + (b - a) / 2;
    if (v[c] > v[b]) a = c + 1;
    else b = c;
  }
  cout << "rotated " << a;
}
