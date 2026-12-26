// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<tuple<string, int, double>> items = {{"milk", 2, 1.1}, {"bread", 1, 2.5}, {"tea", 3, 3.2}};
  double sum = 0;
  for (auto& [name, n, price] : items) {
    double line = n * price;
    cout << setw(8) << name << setw(6) << fixed << setprecision(2) << line << '\n';
    sum += line;
  }
  double tax = sum * 0.07;
  cout << sum + tax;
}
