// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};
  for (int i = 0; i < 3; i++)
    for (int j = i + 1; j < 3; j++) swap(m[i][j], m[j][i]);
  for (auto& r : m) reverse(begin(r), end(r));
  for (auto& r : m) for (int x : r) cout << x << " ";
}
