// expect: sliding-window
// allow: hash-lookup,prefix-sum
#include <bits/stdc++.h>
using namespace std;
int atMost(vector<int>& bits, int goal) {
  if (goal < 0) return 0;
  int left = 0, sum = 0, total = 0;
  for (int right = 0; right < (int)bits.size(); right++) {
    sum += bits[right];
    while (sum > goal) sum -= bits[left++];
    total += right - left + 1;
  }
  return total;
}
int main() {
  vector<int> bits = {1, 0, 1, 0, 1};
  cout << atMost(bits, 2) - atMost(bits, 1);
}
