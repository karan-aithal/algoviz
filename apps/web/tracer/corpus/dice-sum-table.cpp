// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  int sum = 0, rolls[] = {4, 2, 6, 6, 1};
  bool doubleSix = false;
  for (int i = 0; i < 5; i++) {
    sum += rolls[i];
    if (i && rolls[i] == 6 && rolls[i - 1] == 6) doubleSix = true;
  }
  if (doubleSix) sum *= 2;
  cout << sum;
}
