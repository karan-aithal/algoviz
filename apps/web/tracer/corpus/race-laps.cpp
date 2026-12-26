// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, vector<double>> laps = {{"Kim", {61.2, 59.8, 60.5}}, {"Lou", {60.1, 60.9, 58.7}}};
  for (auto& [who, t] : laps) {
    double sum = 0;
    for (double x : t) sum += x;
    cout << who << " " << sum / t.size() << "\n";
  }
}
