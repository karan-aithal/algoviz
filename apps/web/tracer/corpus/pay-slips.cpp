// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  struct Worker { string name; double hours, rate; };
  vector<Worker> staff = {{"Ann", 38, 20}, {"Bob", 45, 18}, {"Cid", 50, 25}};
  double bill = 0;
  for (auto& w : staff) {
    double extra = max(0.0, w.hours - 40);
    double pay = (w.hours - extra) * w.rate + extra * w.rate * 1.5;
    bill += pay;
    cout << w.name << " " << pay << "\n";
  }
  cout << bill;
}
