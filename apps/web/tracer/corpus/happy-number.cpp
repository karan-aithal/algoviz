// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
int step(int n) {
  int s = 0;
  while (n) { s += (n % 10) * (n % 10); n /= 10; }
  return s;
}
int main() {
  int slow = 19, fast = step(19);
  while (fast != 1 && slow != fast) {
    slow = step(slow);
    fast = step(step(fast));
  }
  cout << (fast == 1);
}
