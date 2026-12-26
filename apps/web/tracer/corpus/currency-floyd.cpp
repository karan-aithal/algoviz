// expect: floyd-warshall
// allow: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  double r[3][3] = {{1, 0.9, 0.8}, {1.1, 1, 0.9}, {1.25, 1.1, 1}};
  for (int k = 0; k < 3; k++)
    for (int i = 0; i < 3; i++)
      for (int j = 0; j < 3; j++)
        r[i][j] = max(r[i][j], r[i][k] * r[k][j]);
  cout << r[0][0];
}
