// expect: sorting:Selection sort
#include <bits/stdc++.h>
using namespace std;
struct Kid { string name; int marks; };
void rankAll(vector<Kid>& k) {
  for (size_t i = 0; i + 1 < k.size(); i++) {
    size_t top = i;
    for (size_t j = i + 1; j < k.size(); j++) if (k[j].marks > k[top].marks) top = j;
    if (top != i) swap(k[i], k[top]);
  }
}
int main() {
  vector<Kid> k = {{"a", 50}, {"b", 90}, {"c", 70}, {"d", 85}, {"e", 60}};
  rankAll(k);
  for (auto& x : k) cout << x.name;
}
