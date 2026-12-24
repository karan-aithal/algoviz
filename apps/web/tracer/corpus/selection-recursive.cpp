// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
void order(vector<int>& a, int from) {
  if (from >= (int)a.size() - 1) return;
  int least = from;
  for (int i = from + 1; i < a.size(); i++) {
    if (a[i] < a[least]) least = i;
  }
  if (least != from) swap(a[from], a[least]);
  order(a, from + 1);
}
int main() {
  vector<int> a = {29, 10, 14, 37, 13, 5};
  order(a, 0);
  for (int x : a) cout << x << " ";
}
