// expect: sorting:Counting sort
// allow: sorting:Sorting,sorting:Bucket sort,frequency
#include <bits/stdc++.h>
using namespace std;
int main() {
  int a[] = {8, 3, 2, 7, 4, 6, 8, 3};
  int n = 8, lo = *min_element(a, a + n), hi = *max_element(a, a + n);
  vector<int> holes(hi - lo + 1, 0);
  for (int x : a) holes[x - lo]++;
  int at = 0;
  for (int h = 0; h < (int)holes.size(); h++)
    while (holes[h]-- > 0) a[at++] = h + lo;
  for (int x : a) cout << x << " ";
}
