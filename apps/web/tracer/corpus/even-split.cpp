// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  int v[] = {1, 7, 3, 6, 5, 6}, n = 6;
  int before[7] = {0};
  for (int* p = v; p != v + n; ++p) before[p - v + 1] = before[p - v] + *p;
  for (int i = 0; i < n; i++)
    if (before[i] == before[n] - before[i + 1]) { cout << i; return 0; }
  cout << -1;
}
