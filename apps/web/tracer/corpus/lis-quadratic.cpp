// expect: dp
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {3, 10, 2, 1, 20, 4, 25}, len(7, 1);
  for (int i = 0; i < 7; i++)
    for (int j = 0; j < i; j++)
      if (a[j] < a[i] && len[j] + 1 > len[i])
        len[i] = len[j] + 1;
  cout << *max_element(len.begin(), len.end());
}
