// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  float h[6] = {1.8f, 1.6f, 1.75f, 1.5f, 1.9f, 1.55f};
  for (float* p = h; p < h + 5; ++p) {
    float* tiny = min_element(p, h + 6);
    iter_swap(p, tiny);
  }
  for (float x : h) cout << x << ' ';
}
