// expect: kadane
// allow: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  list<int> mood = {-2, 3, -1, 4, -6, 2, 5, -3};
  int streak = 0, best = INT_MIN;
  for (int m : mood) {
    streak = streak > 0 ? streak + m : m;
    best = streak > best ? streak : best;
  }
  cout << best;
}
