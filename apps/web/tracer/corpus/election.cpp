// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> names = {"Ada", "Bo", "Cy"};
  vector<int> votes = {12, 30, 21};
  int total = 0, best = 0;
  for (int i = 0; i < 3; i++) {
    total += votes[i];
    if (votes[i] > votes[best]) best = i;
  }
  cout << names[best] << " " << 100.0 * votes[best] / total << "%";
}
