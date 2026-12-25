// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
int main() {
  int people[] = {3, 5, 3, 4, 1, 2};
  int limit = 5, boats = 0;
  sort(people, people + 6);
  for (int light = 0, heavy = 5; light <= heavy; heavy--) {
    if (people[light] + people[heavy] <= limit) light++;
    boats++;
  }
  cout << boats;
}
