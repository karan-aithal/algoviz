// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
bool enough(const vector<int>& bloom, int day, int need, int k) {
  int made = 0, run = 0;
  for (int b : bloom) {
    if (b <= day) { if (++run == k) { made++; run = 0; } }
    else run = 0;
  }
  return made >= need;
}
int main() {
  vector<int> bloom = {7, 7, 7, 12, 7, 7, 10, 3};
  int early = 1, late = 12;
  while (early < late) {
    int day = early + (late - early) / 2;
    if (enough(bloom, day, 2, 3)) late = day;
    else early = day + 1;
  }
  cout << early;
}
