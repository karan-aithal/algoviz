// expect: prim
#include <bits/stdc++.h>
using namespace std;
int main() {
vector<vector<pair<int,int>>> g = {{{1,4},{2,1}},{{0,4},{2,2},{3,1}},{{0,1},{1,2},{3,5}},{{1,1},{2,5},{4,3}},{{3,3}}};
vector<int> key(5, 1e9);
key[0] = 0;
vector<bool> in(5,false);
set<pair<int,int>> st;
st.insert({0,0});
while (!st.empty()) {
auto it = *st.begin();
int u = it.second;
st.erase(st.begin());
in[u] = true;
for (auto [v, wt] : g[u]) {
if (!in[v] && wt < key[v]) {
st.erase({key[v], v});
key[v] = wt;
st.insert({key[v], v});
}
}
}
int sum = 0;
for (int x : key) sum += x;
cout << sum;
}
