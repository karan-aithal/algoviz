// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> w = {1, 7, 3, 6, 5, 6};
  vector<int> left(w.size()), right(w.size());
  for (size_t i = 1; i < w.size(); i++) left[i] = left[i - 1] + w[i - 1];
  for (int i = w.size() - 2; i >= 0; i--) right[i] = right[i + 1] + w[i + 1];
  for (size_t i = 0; i < w.size(); i++) if (left[i] == right[i]) { cout << i; break; }
}
