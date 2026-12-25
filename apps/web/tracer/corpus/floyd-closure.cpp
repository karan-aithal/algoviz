// expect: floyd-warshall
#include <bits/stdc++.h>
using namespace std;
int main() {
  bool r[5][5] = {{0, 1, 0, 0, 0}, {0, 0, 1, 0, 0}, {0, 0, 0, 1, 0}, {0, 0, 0, 0, 0}, {1, 0, 0, 0, 0}};
  for (int k = 0; k < 5; k++)
    for (int i = 0; i < 5; i++)
      for (int j = 0; j < 5; j++)
        r[i][j] = r[i][j] || (r[i][k] && r[k][j]);
  int pairs = 0;
  for (auto& row : r) for (bool x : row) pairs += x;
  cout << pairs;
}
