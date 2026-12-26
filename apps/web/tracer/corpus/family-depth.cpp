// expect: dfs
#include <bits/stdc++.h>
using namespace std;
struct Member { string name; vector<Member> kids; };
int depth(const Member& m) {
  int d = 0;
  for (auto& k : m.kids) d = max(d, depth(k));
  return d + 1;
}
int main() {
  Member top{"ada", {{"ben", {{"cat", {}}, {"dov", {{"eli", {}}}}}}, {"fay", {}}}};
  cout << depth(top);
}
