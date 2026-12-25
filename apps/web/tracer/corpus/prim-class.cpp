// expect: prim
#include <bits/stdc++.h>
using namespace std;
class City {
  vector<vector<int>> w;
public:
  City(vector<vector<int>> m) : w(move(m)) {}
  int cable() {
    int n = w.size(), sum = 0;
    vector<int> best(n, INT_MAX);
    vector<char> in(n, 0);
    best[0] = 0;
    for (int step = 0; step < n; step++) {
      int u = -1;
      for (int i = 0; i < n; i++)
        if (!in[i] && (u < 0 || best[i] < best[u])) u = i;
      in[u] = 1;
      sum += best[u];
      for (int v = 0; v < n; v++)
        if (w[u][v] && !in[v]) best[v] = min(best[v], w[u][v]);
    }
    return sum;
  }
};
int main() {
  City c({{0, 2, 0, 6, 0}, {2, 0, 3, 8, 5}, {0, 3, 0, 0, 7}, {6, 8, 0, 0, 9}, {0, 5, 7, 9, 0}});
  cout << c.cable();
}
