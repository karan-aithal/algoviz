// expect: fast-slow
#include <bits/stdc++.h>
using namespace std;
struct Node { int val; Node* next; Node(int x) : val(x), next(NULL) {} };
int main() {
  Node* a = new Node(3);
  a->next = new Node(2);
  a->next->next = new Node(0);
  a->next->next->next = new Node(-4);
  a->next->next->next->next = a->next;
  Node* one = a;
  Node* two = a;
  bool loop = false;
  while (two && two->next) {
    one = one->next;
    two = two->next->next;
    if (one == two) {
      loop = true;
      break;
    }
  }
  cout << loop;
}
