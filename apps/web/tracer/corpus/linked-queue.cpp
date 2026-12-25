// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Item { int v; Item* next = nullptr; };
class Queue {
  Item *head = nullptr, *tail = nullptr;
public:
  void push(int v) {
    Item* n = new Item{v};
    if (tail) tail->next = n; else head = n;
    tail = n;
  }
  int pop() {
    Item* old = head;
    int v = old->v;
    head = head->next;
    if (!head) tail = nullptr;
    delete old;
    return v;
  }
  bool empty() { return !head; }
};
int main() {
  Queue q;
  for (int x : {3, 1, 2}) q.push(x);
  while (!q.empty()) cout << q.pop() << ' ';
}
