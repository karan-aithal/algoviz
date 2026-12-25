// expect: sliding-window
// allow: frequency
#include <bits/stdc++.h>
using namespace std;
int longest(string s, int k) {
  int count[26] = {}, left = 0, most = 0, best = 0;
  for (int right = 0; right < s.size(); right++) {
    most = max(most, ++count[s[right] - 'A']);
    if (right - left + 1 - most > k) {
      count[s[left] - 'A']--;
      left++;
    }
    best = max(best, right - left + 1);
  }
  return best;
}
int main() { cout << longest("AABABBA", 1); }
