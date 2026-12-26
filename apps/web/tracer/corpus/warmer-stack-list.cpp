// expect: monotonic-stack
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> price = {8, 4, 6, 2, 3};
  vector<int> last;
  for (int i = 0; i < (int)price.size(); i++) {
    while (!last.empty() && price[last.back()] >= price[i]) {
      price[last.back()] -= price[i];
      last.pop_back();
    }
    last.push_back(i);
  }
  for (int p : price) cout << p << " ";
}
