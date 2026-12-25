// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, vector<int>> marks;
  marks["ann"] = {90, 80};
  marks["bob"] = {70};
  marks["ann"].push_back(100);
  for (auto& [who, m] : marks) {
    double sum = 0;
    for (int x : m) sum += x;
    cout << who << ' ' << sum / m.size() << "\n";
  }
}
