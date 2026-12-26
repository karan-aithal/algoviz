// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Pet { string name; int hunger; };
int main() {
  vector<Pet> pets = {{"rex", 7}, {"tom", 3}, {"kiki", 5}};
  int food = 12;
  for (auto& p : pets) {
    int eats = min(p.hunger, food);
    p.hunger -= eats;
    food -= eats;
  }
  for (auto& p : pets) cout << p.name << p.hunger << ' ';
  cout << food;
}
