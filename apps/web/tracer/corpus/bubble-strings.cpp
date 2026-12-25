// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<string> names = {"mia", "zoe", "ben", "ada", "kim"};
  bool again = true;
  while (again) {
    again = false;
    for (size_t i = 1; i < names.size(); ++i) {
      if (names[i] < names[i - 1]) {
        names[i].swap(names[i - 1]);
        again = true;
      }
    }
  }
  for (auto& n : names) cout << n << ' ';
}
