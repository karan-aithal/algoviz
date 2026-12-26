// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> temp = {20, 22, 19, 24, 25, 23, 21, 18};
  queue<int> last;
  int sum = 0;
  for (int t : temp) {
    last.push(t);
    sum += t;
    if (last.size() > 3) { sum -= last.front(); last.pop(); }
    if (last.size() == 3) cout << sum / 3.0 << ' ';
  }
}
