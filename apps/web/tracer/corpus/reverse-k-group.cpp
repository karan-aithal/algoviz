// expect: list-reversal
#include <bits/stdc++.h>
using namespace std;
struct Node { int v; Node* next; };
Node* reverseK(Node* head, int k) {
  Node* cur = head;
  int n = 0;
  while (cur && n < k) { cur = cur->next; n++; }
  if (n < k) return head;
  Node* prev = reverseK(cur, k);
  while (n--) {
    Node* nx = head->next;
    head->next = prev;
    prev = head;
    head = nx;
  }
  return prev;
}
int main() {
  Node* h = nullptr;
  for (int i = 6; i >= 1; i--) h = new Node{i, h};
  h = reverseK(h, 3);
  for (Node* p = h; p; p = p->next) cout << p->v << " ";
}
