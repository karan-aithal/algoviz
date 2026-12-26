// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
int main() {
  set<string> invited = {"ann", "bob", "cid", "dee"};
  int turned = 0;
  for (string who : {"bob", "zed", "ann", "max"}) {
    if (invited.contains(who)) cout << "welcome " << who << '\n';
    else ++turned;
  }
  cout << turned;
}
