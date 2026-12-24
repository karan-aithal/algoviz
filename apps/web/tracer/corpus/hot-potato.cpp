// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  deque<string> ring = {"Ann", "Bob", "Cy", "Di", "Ed"};
  while (ring.size() > 1) {
    for (int i = 0; i < 2; i++) {
      ring.push_back(ring.front());
      ring.pop_front();
    }
    cout << ring.front() << " ";
    ring.pop_front();
  }
  cout << ring.front();
}
