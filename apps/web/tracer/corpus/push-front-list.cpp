// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* next; };
int main() {
  Node* head = nullptr;
  for (int i = 1; i <= 5; i++) {
    Node* n = new Node;
    n->v = i * i;
    n->next = head;
    head = n;
  }
  int sum = 0;
  while (head) {
    sum += head->v;
    Node* old = head;
    head = head->next;
    delete old;
  }
  cout << sum;
}
