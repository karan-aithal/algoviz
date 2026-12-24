// expect: huffman
#include <bits/stdc++.h>
using namespace std;
int main() {
  multiset<int> files = {20, 4, 8, 2};
  int cost = 0;
  while (files.size() > 1) {
    int a = *files.begin();
    files.erase(files.begin());
    int b = *files.begin();
    files.erase(files.begin());
    files.insert(a + b);
    cost += a + b;
  }
  cout << cost;
}
