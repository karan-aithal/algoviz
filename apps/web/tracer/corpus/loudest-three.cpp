// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> db = {55, 80, 62, 91, 47, 88, 70};
  multiset<int> top;
  for (int d : db) {
    top.insert(d);
    if (top.size() > 3) top.erase(top.begin());
  }
  cout << *top.begin();
}
