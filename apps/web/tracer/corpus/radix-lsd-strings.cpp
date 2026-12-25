// expect: sorting:Radix sort
// allow: sorting:Counting sort,frequency
#include <bits/stdc++.h>
using namespace std;
void radixSort(vector<int>& arr) {
  int biggest = *max_element(arr.begin(), arr.end());
  for (int exp = 1; biggest / exp > 0; exp *= 10) {
    vector<vector<int>> bucket(10);
    for (int x : arr) bucket[(x / exp) % 10].push_back(x);
    int k = 0;
    for (auto& b : bucket)
      for (int x : b) arr[k++] = x;
  }
}
int main() {
  vector<int> arr = {170, 45, 75, 90, 802, 24, 2, 66};
  radixSort(arr);
  for (int x : arr) cout << x << " ";
}
