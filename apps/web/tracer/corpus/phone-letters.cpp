// expect: backtracking
#include <bits/stdc++.h>
using namespace std;
class Solution {
  vector<string> keys = {"", "", "abc", "def", "ghi"};
  vector<string> out;
  string cur;
  void go(const string& d, int i) {
    if (i == d.size()) {
      out.push_back(cur);
      return;
    }
    for (char c : keys[d[i] - '0']) {
      cur.push_back(c);
      go(d, i + 1);
      cur.pop_back();
    }
  }
public:
  vector<string> letterCombinations(string d) {
    go(d, 0);
    return out;
  }
};
int main() {
  for (auto& s : Solution().letterCombinations("23")) cout << s << " ";
}
