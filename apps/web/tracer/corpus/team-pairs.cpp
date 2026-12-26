// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
vector<int> skill = {4, 8, 6, 2, 9, 3};
int best = INT_MAX;
void split(size_t i, vector<int>& a, vector<int>& b) {
  if (i == skill.size()) {
    if (a.size() == b.size())
      best = min(best, abs(accumulate(a.begin(), a.end(), 0) - accumulate(b.begin(), b.end(), 0)));
    return;
  }
  a.push_back(skill[i]); split(i + 1, a, b); a.pop_back();
  b.push_back(skill[i]); split(i + 1, a, b); b.pop_back();
}
int main() {
  skill.resize(4);
  vector<int> a, b;
  split(0, a, b);
  cout << best;
}
