// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
struct Band { int from; double price; };
double priceOf(const vector<Band>& bands, int kwh) {
  int lo = 0, hi = (int)bands.size() - 1, hit = 0;
  while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (bands[mid].from <= kwh) { hit = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  return bands[hit].price;
}
int main() {
  vector<Band> bands = {{0, 0.1}, {100, 0.15}, {250, 0.2}, {500, 0.3}, {900, 0.4}};
  cout << priceOf(bands, 260) << " " << priceOf(bands, 899);
}
