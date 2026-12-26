// expect: list-reversal
// allow: dfs
#include <bits/stdc++.h>
using namespace std;
struct Car { int id; shared_ptr<Car> next; };
int main() {
  shared_ptr<Car> front;
  for (int i = 4; i > 0; i--) front = make_shared<Car>(Car{i, front});
  shared_ptr<Car> back;
  while (front) {
    auto next = front->next;
    front->next = back;
    back = front;
    front = next;
  }
  for (auto c = back; c; c = c->next) cout << c->id;
}
