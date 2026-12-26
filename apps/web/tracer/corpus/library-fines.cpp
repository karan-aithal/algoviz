// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  map<string, int> late = {{"Dune", 3}, {"Emma", 0}, {"Ulysses", 12}};
  double owed = 0;
  for (auto& [book, days] : late) {
    double fine = days > 10 ? 5 : days * 0.4;
    owed += fine;
    cout << book << ": " << fine << "\n";
  }
  cout << "total " << owed;
}
