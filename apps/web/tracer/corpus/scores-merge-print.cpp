// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> names = {"Ann", "Bob", "Cid"};
  vector<vector<int>> marks = {{7, 9, 8}, {5, 6, 10}, {9, 9, 7}};
  vector<double> mean;
  for (auto& m : marks) mean.push_back(accumulate(m.begin(), m.end(), 0.0) / m.size());
  int best = max_element(mean.begin(), mean.end()) - mean.begin();
  cout << names[best] << " " << mean[best];
}
