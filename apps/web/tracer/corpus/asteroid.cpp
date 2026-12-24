// expect: 
// allow: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {5, 10, -5, 3, -20, 8};
  vector<int> s;
  for (int x : a) {
    bool alive = true;
    while (alive && x < 0 && !s.empty() && s.back() > 0) {
      if (s.back() >= -x) alive = false;
      if (s.back() <= -x) s.pop_back();
    }
    if (alive) s.push_back(x);
  }
  for (int x : s) cout << x << " ";
}
