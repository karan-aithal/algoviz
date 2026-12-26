// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* next; };
struct List {
  Node* head = nullptr;
  int n = 0;
  void add(int v) {
    Node** p = &head;
    while (*p) p = &(*p)->next;
    *p = new Node{v, nullptr};
    n++;
  }
  int sum() { int s = 0; for (Node* p = head; p; p = p->next) s += p->v; return s; }
};
int main() { List l; for (int x : {4, 7, 1}) l.add(x); cout << l.n << " " << l.sum(); }
