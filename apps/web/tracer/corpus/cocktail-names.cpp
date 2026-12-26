// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  list<int> in = {7, 3, 9, 1, 5};
  vector<int> out;
  while (!in.empty()) {
    auto low = in.begin();
    for (auto it = in.begin(); it != in.end(); ++it) if (*it < *low) low = it;
    out.push_back(*low);
    in.erase(low);
  }
  for (int x : out) cout << x << ' ';
}
