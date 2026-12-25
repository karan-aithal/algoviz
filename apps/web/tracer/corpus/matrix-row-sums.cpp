// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[3][4] = {{1, 2, 3, 4}, {5, 6, 7, 8}, {9, 10, 11, 12}};
  int rowSum[3] = {}, colSum[4] = {};
  for (int i = 0; i < 3; i++)
    for (int j = 0; j < 4; j++) {
      rowSum[i] += m[i][j];
      colSum[j] += m[i][j];
    }
  for (int r : rowSum) cout << r << " ";
  for (int c : colSum) cout << c << " ";
}
