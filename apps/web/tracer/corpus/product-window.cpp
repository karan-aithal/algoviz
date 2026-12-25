// expect: sliding-window
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {10, 5, 2, 6, 3, 1};
  int limit = 100, ways = 0;
  long product = 1;
  int start = 0;
  for (int end = 0; end < a.size(); end++) {
    product *= a[end];
    while (start <= end && product >= limit) product /= a[start++];
    ways += end - start + 1;
  }
  cout << ways;
}
