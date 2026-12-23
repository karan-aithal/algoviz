// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> v = {2, 7, 11, 15};
  int hits = 0;
  for (int i = 0; i < v.size(); i++)
    for (int j = i + 1; j < v.size(); j++)
      if (v[i] + v[j] == 9) hits++;
}
