// expect: 
#include <bits/stdc++.h>
using namespace std;
class Account {
  string owner;
  double balance = 0;
  vector<string> log;
public:
  Account(string o) : owner(move(o)) {}
  bool withdraw(double x) {
    if (x > balance) { log.push_back("refused"); return false; }
    balance -= x;
    log.push_back("out");
    return true;
  }
  void deposit(double x) { balance += x; log.push_back("in"); }
  double rest() const { return balance; }
};
int main() {
  Account a("Kim");
  a.deposit(100);
  a.withdraw(30);
  a.withdraw(90);
  a.deposit(5);
  cout << a.rest();
}
