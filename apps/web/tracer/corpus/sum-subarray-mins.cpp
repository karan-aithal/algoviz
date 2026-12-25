// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> arr = {3, 1, 2, 4};
  int n = arr.size();
  vector<int> left(n), right(n), s;
  for (int i = 0; i < n; i++) {
    while (!s.empty() && arr[s.back()] > arr[i]) s.pop_back();
    left[i] = s.empty() ? i + 1 : i - s.back();
    s.push_back(i);
  }
  s.clear();
  for (int i = n - 1; i >= 0; i--) {
    while (!s.empty() && arr[s.back()] >= arr[i]) s.pop_back();
    right[i] = s.empty() ? n - i : s.back() - i;
    s.push_back(i);
  }
  int total = 0;
  for (int i = 0; i < n; i++) total += arr[i] * left[i] * right[i];
  cout << total;
}
