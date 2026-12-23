// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {4, 2, 7, 1, 9};
  int sum = 0, big = 0;
  for (int i = 0; i < v.size(); i++) { sum += v[i]; if (v[i] > big) big = v[i]; }
}
