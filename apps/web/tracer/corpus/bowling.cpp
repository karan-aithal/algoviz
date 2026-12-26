// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> rolls = {10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1};
  int score = 0, at = 0;
  for (int frame = 0; frame < 10; frame++) {
    if (rolls[at] == 10) { score += 10 + rolls[at + 1] + rolls[at + 2]; at++; }
    else if (rolls[at] + rolls[at + 1] == 10) { score += 10 + rolls[at + 2]; at += 2; }
    else { score += rolls[at] + rolls[at + 1]; at += 2; }
  }
  cout << score;
}
