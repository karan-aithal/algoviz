// expect: sorting:Bubble sort
#include <bits/stdc++.h>
using namespace std;
template <typename T>
void order(vector<T>& v) {
  bool moved = true;
  for (size_t end = v.size(); moved && end > 1; end--) {
    moved = false;
    for (size_t i = 0; i + 1 < end; i++)
      if (v[i + 1] < v[i]) { T t = v[i]; v[i] = v[i + 1]; v[i + 1] = t; moved = true; }
  }
}
int main() { vector<string> v = {"pear", "fig", "kiwi", "apple", "date"}; order(v); for (auto& s : v) cout << s << " "; }
