// expect: sorting:Insertion sort
#include <bits/stdc++.h>
using namespace std;
class Rank {
  vector<int> v;
public:
  Rank(initializer_list<int> l) : v(l) {}
  void sort() {
    for (size_t i = 1; i < v.size(); ++i)
      for (size_t j = i; j && v[j] < v[j - 1]; --j) std::swap(v[j], v[j - 1]);
  }
  void show() const { for (int x : v) cout << x << ' '; }
};
int main() { Rank r{5, 2, 9, 1, 6}; r.sort(); r.show(); }
