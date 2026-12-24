// expect: sorting:Bubble sort
// allow: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> a;
  for (int x : {6, 2, 9, 4, 1}) {
    a.push_back(x);
  }
  for (int i = 0; i < a.size(); i++)
    for (int j = 0; j + 1 < a.size() - i; j++)
      if (a[j] > a[j + 1])
        swap(a[j], a[j + 1]);
  cout << a[0];
}
