// expect:
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, int> visits;
  visits["home"] = 1;
  visits["home"]++;
  cout << visits["home"];
}
