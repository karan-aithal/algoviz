// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a = {2, 3, 5, 7, 11, 13, 17, 19, 23};
  int pos = -1;
  for (int step = 8; step > 0; step /= 2)
    if (pos + step < (int)a.size() && a[pos + step] < 14) pos += step;
  cout << pos + 1;
}
