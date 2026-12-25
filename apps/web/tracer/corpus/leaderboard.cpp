// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Score { string who; int points; };
int main() {
  vector<Score> all = {{"ann", 30}, {"bob", 50}, {"cy", 40}};
  sort(all.begin(), all.end(), [](auto& a, auto& b) { return a.points > b.points; });
  int place = 1;
  for (auto& s : all) cout << place++ << ". " << s.who << ' ' << s.points << '\n';
}
