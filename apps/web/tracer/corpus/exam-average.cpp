// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  double marks[3][4] = {{55, 60, 71, 80}, {90, 85, 77, 92}, {40, 52, 66, 58}};
  for (auto& row : marks) {
    double sum = 0;
    for (double m : row) sum += m;
    double avg = sum / 4;
    cout << avg << (avg >= 60 ? " pass\n" : " fail\n");
  }
}
