// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Account {
  string owner;
  double balance = 0;
  void deposit(double x) { balance += x; }
  bool withdraw(double x) {
    if (x > balance) return false;
    balance -= x;
    return true;
  }
};
int main() {
  vector<Account> all(3);
  double amounts[] = {100, 250, 75};
  for (int i = 0; i < 3; i++) all[i].deposit(amounts[i]);
  int refused = 0;
  for (auto& a : all) if (!a.withdraw(90)) refused++;
  cout << refused;
}
