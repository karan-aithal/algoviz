// expect: kadane
// allow: dp
#include <bits/stdc++.h>
using namespace std;
long best(const long* v, size_t n) {
  long here = v[0], top = v[0];
  while (--n) {
    ++v;
    here = max(*v, here + *v);
    top = max(top, here);
  }
  return top;
}
int main() {
  long v[] = {-3, 5, -2, 6, -9, 4, 1};
  cout << best(v, 7);
}
