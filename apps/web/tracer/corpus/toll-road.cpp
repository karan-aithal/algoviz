// expect: prefix-sum
#include <bits/stdc++.h>
using namespace std;
struct Toll {
  int total[7] = {};
  Toll(initializer_list<int> gates) { int i = 0; for (int g : gates) { total[i + 1] = total[i] + g; i++; } }
  int cost(int a, int b) const { return total[b] - total[a]; }
};
int main() {
  Toll t{2, 5, 1, 4, 3, 6};
  cout << t.cost(0, 3) << ' ' << t.cost(2, 6);
}
