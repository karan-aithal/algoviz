// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int m[4][4], sum = 0;
  for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) m[i][j] = i * 4 + j;
  for (int i = 0; i < 4; i++) {
    sum += m[i][i];
    if (i != 3 - i) sum += m[i][3 - i];
  }
  cout << sum;
}
