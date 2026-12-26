// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
class Ledger {
  vector<long> run{0};
public:
  void book(int amount) { run.push_back(run.back() + amount); }
  long between(int a, int b) const { return run[b] - run[a]; }
};
int main() {
  Ledger l;
  for (int x : {50, -20, 30, 10, -5}) l.book(x);
  cout << l.between(1, 4) << " " << l.between(0, 5);
}
