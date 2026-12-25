// expect: binary-search
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {6, 7, 9, 1, 2, 4, 5}, want = 2;
  int i = 0, j = 6, at = -1;
  while (i <= j && at < 0) {
    int k = i + (j - i) / 2;
    if (a[k] == want) at = k;
    else if (a[i] <= a[k]) {
      if (a[i] <= want && want < a[k]) j = k - 1;
      else i = k + 1;
    } else {
      if (a[k] < want && want <= a[j]) i = k + 1;
      else j = k - 1;
    }
  }
  cout << at;
}
