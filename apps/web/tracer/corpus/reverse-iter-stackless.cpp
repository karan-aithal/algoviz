// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Node { int data; Node* next; };
int main() {
  Node* head = nullptr;
  for (int i = 5; i >= 1; i--) head = new Node{i, head};
  Node *prev = nullptr, *cur = head;
  while (cur != nullptr) {
    Node* after = cur->next;
    cur->next = prev;
    prev = cur;
    cur = after;
  }
  for (Node* p = prev; p; p = p->next) cout << p->data << " ";
}
