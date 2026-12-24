// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<double> temps = {20.5, 22.0, 19.5, 24.0, 23.0};
  vector<double> avg;
  double mean = 0;
  for (int i = 0; i < temps.size(); i++) {
    mean += (temps[i] - mean) / (i + 1);
    avg.push_back(mean);
  }
  for (double a : avg) cout << a << " ";
}
