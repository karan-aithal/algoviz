// expect: running-best
// allow: kadane,dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> price = {7, 1, 5, 3, 6, 4};
  int low = price[0], profit = 0;
  for (int p : price) {
    if (p < low) low = p;
    else if (p - low > profit) profit = p - low;
  }
  cout << profit;
}
