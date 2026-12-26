// expect: kruskal,union-find
// allow: sorting:Sorting
#include <bits/stdc++.h>
using namespace std;
class Network {
  struct Cable { int a, b, price; bool operator<(const Cable& o) const { return price < o.price; } };
  vector<Cable> cables;
  vector<int> group;
  int find(int x) { while (group[x] != x) x = group[x]; return x; }
public:
  Network(int n) : group(n) { iota(group.begin(), group.end(), 0); }
  void offer(int a, int b, int price) { cables.push_back({a, b, price}); }
  int cheapest() {
    sort(cables.begin(), cables.end());
    int cost = 0;
    for (const Cable& c : cables) {
      int x = find(c.a), y = find(c.b);
      if (x == y) continue;
      group[y] = x;
      cost += c.price;
    }
    return cost;
  }
};
int main() {
  Network n(5);
  n.offer(0, 1, 4); n.offer(1, 2, 8); n.offer(2, 3, 7); n.offer(3, 4, 9); n.offer(0, 4, 1); n.offer(1, 4, 2); n.offer(2, 4, 6);
  cout << n.cheapest();
}
