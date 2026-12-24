// expect: expand-centre
#include <bits/stdc++.h>
using namespace std;
class Solution {
  int grow(const string& s, int i, int j) {
    int found = 0;
    while (i >= 0 && j < s.size() && s[i] == s[j]) {
      found++;
      i--;
      j++;
    }
    return found;
  }
public:
  int countSubstrings(string s) {
    int total = 0;
    for (int c = 0; c < s.size(); c++) {
      total += grow(s, c, c);
      total += grow(s, c, c + 1);
    }
    return total;
  }
};
int main() { cout << Solution().countSubstrings("abacabbc"); }
