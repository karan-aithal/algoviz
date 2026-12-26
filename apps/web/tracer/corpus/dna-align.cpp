// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  string a = "GATTACA", b = "GCATGCU";
  vector<vector<int>> score(a.size() + 1, vector<int>(b.size() + 1));
  for (size_t i = 0; i <= a.size(); i++) score[i][0] = -int(i);
  for (size_t j = 0; j <= b.size(); j++) score[0][j] = -int(j);
  for (size_t i = 1; i <= a.size(); i++)
    for (size_t j = 1; j <= b.size(); j++)
      score[i][j] = max({score[i - 1][j - 1] + (a[i - 1] == b[j - 1] ? 1 : -1), score[i - 1][j] - 1, score[i][j - 1] - 1});
  cout << score.back().back();
}
