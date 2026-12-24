// expect: lru-cache
// allow: hash-lookup
#include <bits/stdc++.h>
using namespace std;
struct Node { int key, val; Node *prev, *next; Node(int k, int v) : key(k), val(v), prev(nullptr), next(nullptr) {} };
class LRUCache {
  int cap;
  unordered_map<int, Node*> m;
  Node *head, *tail;
  void drop(Node* n) {
    n->prev->next = n->next;
    n->next->prev = n->prev;
  }
  void front(Node* n) {
    n->next = head->next;
    n->prev = head;
    head->next->prev = n;
    head->next = n;
  }
public:
  LRUCache(int c) : cap(c) {
    head = new Node(0, 0);
    tail = new Node(0, 0);
    head->next = tail;
    tail->prev = head;
  }
  int get(int k) {
    if (!m.count(k)) return -1;
    Node* n = m[k];
    drop(n);
    front(n);
    return n->val;
  }
  void put(int k, int v) {
    if (m.count(k)) {
      m[k]->val = v;
      drop(m[k]);
      front(m[k]);
      return;
    }
    if (m.size() == cap) {
      Node* old = tail->prev;
      drop(old);
      m.erase(old->key);
      delete old;
    }
    m[k] = new Node(k, v);
    front(m[k]);
  }
};
int main() {
  LRUCache c(2);
  c.put(1, 10);
  c.put(2, 20);
  cout << c.get(1);
  c.put(3, 30);
  cout << c.get(2) << c.get(3);
}
