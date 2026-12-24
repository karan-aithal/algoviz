// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Node { int data; Node* next; };
int main() {
  Node* head = nullptr;
  for (int v : {4, 6, 3, 6, 1}) head = new Node{v, head};
  Node** link = &head;
  while (*link) {
    if ((*link)->data == 6) *link = (*link)->next;
    else link = &(*link)->next;
  }
  for (Node* p = head; p; p = p->next) cout << p->data << " ";
}
