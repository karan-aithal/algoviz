// expect: 
// allow: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  string s = "racecar";
  deque<char> d(s.begin(), s.end());
  bool ok = true;
  while (d.size() > 1) {
    if (d.front() != d.back()) ok = false;
    d.pop_front();
    d.pop_back();
  }
  cout << ok;
}
