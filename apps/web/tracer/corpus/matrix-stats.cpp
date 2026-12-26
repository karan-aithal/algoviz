// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int score[3][4] = {{7, 8, 6, 9}, {5, 9, 9, 7}, {8, 8, 8, 10}};
  for (int s = 0; s < 3; s++) {
    int total = 0, high = 0;
    for (int e = 0; e < 4; e++) { total += score[s][e]; if (score[s][e] > high) high = score[s][e]; }
    cout << total / 4.0 << " " << high << "\n";
  }
}
