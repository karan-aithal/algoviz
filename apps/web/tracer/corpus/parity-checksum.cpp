// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> bytes = {12, 200, 33, 90};
  int key = 7;
  for (int& b : bytes) b ^= key;
  int total = 0;
  for (int b : bytes) total = (total * 3 + b) % 256;
  cout << total;
}
