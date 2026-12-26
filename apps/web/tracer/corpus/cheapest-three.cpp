// expect: top-k
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> offers = {42, 17, 88, 5, 23, 61, 9};
  priority_queue<int> keep;
  for (int o : offers) {
    if (keep.size() < 3) keep.push(o);
    else if (o < keep.top()) { keep.pop(); keep.push(o); }
  }
  while (keep.size()) { cout << keep.top() << " "; keep.pop(); }
}
