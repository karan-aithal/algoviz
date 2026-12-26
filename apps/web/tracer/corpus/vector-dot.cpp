// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<double> a = {1, 2, 3}, b = {4, -5, 6};
  double dot = 0, la = 0, lb = 0;
  for (size_t i = 0; i < a.size(); i++) { dot += a[i] * b[i]; la += a[i] * a[i]; lb += b[i] * b[i]; }
  cout << dot << ' ' << dot / sqrt(la * lb);
}
