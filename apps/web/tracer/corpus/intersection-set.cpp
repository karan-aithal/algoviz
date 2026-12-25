// expect: hash-lookup
#include <bits/stdc++.h>
using namespace std;
vector<int> common(const vector<int>& a, const vector<int>& b) {
  unordered_set<int> left(a.begin(), a.end());
  vector<int> out;
  for (int x : b) {
    if (left.count(x)) {
      out.push_back(x);
      left.erase(x);
    }
  }
  return out;
}
int main() {
  for (int x : common({4, 9, 5, 2}, {9, 4, 9, 8, 4})) cout << x << " ";
}
