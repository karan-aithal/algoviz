// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Node { int data; Node* prev; Node* next; };
int main() {
  Node* head = nullptr;
  for (int x : {4, 3, 2, 1}) {
    Node* n = new Node{x, nullptr, head};
    if (head) head->prev = n;
    head = n;
  }
  Node* cur = head;
  while (cur) {
    Node* t = cur->prev;
    cur->prev = cur->next;
    cur->next = t;
    head = cur;
    cur = cur->prev;
  }
  for (Node* p = head; p; p = p->next) cout << p->data << " ";
}
