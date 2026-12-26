// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
struct Parcel { string to; int grams; };
int main() {
  vector<Parcel> van = {{"Oslo", 900}, {"Rome", 120}, {"Kyiv", 430}, {"Lima", 50}};
  for (size_t pass = van.size(); pass > 1; --pass)
    for (size_t k = 1; k < pass; ++k)
      if (van[k - 1].grams > van[k].grams) swap(van[k - 1], van[k]);
  for (auto& [to, grams] : van) cout << to << " " << grams << "\n";
}
