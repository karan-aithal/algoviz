// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> values = {3, 1, 4, 1, 5};
  vector<int> total(6, 0);
  for (int i = 1; i <= 5; i++) {
    total[i] = total[i - 1] + values[i - 1];
  }
}
