// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  queue<int> people;
  for (int kg : {70, 85, 60, 95, 50}) people.push(kg);
  int trips = 0;
  while (!people.empty()) {
    int load = 0;
    while (!people.empty() && load + people.front() <= 160) { load += people.front(); people.pop(); }
    trips++;
  }
  cout << trips;
}
