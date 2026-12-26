// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
  for (auto& row : m) { int t = row[0]; row[0] = row[2]; row[2] = t; }
  for (auto& row : m) { for (int x : row) cout << x << " "; cout << "\n"; }
}
