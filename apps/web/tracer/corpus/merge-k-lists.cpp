// expect: k-way-merge
// allow: 
#include <bits/stdc++.h>
using namespace std;
struct ListNode { int val; ListNode* next; ListNode(int v, ListNode* n = nullptr) : val(v), next(n) {} };
struct Later { bool operator()(ListNode* a, ListNode* b) const { return a->val > b->val; } };
ListNode* mergeAll(vector<ListNode*>& lists) {
  priority_queue<ListNode*, vector<ListNode*>, Later> pq;
  for (ListNode* l : lists)
    if (l) pq.push(l);
  ListNode dummy(0);
  ListNode* tail = &dummy;
  while (!pq.empty()) {
    ListNode* node = pq.top();
    pq.pop();
    tail->next = node;
    tail = node;
    if (node->next) pq.push(node->next);
  }
  return dummy.next;
}
int main() {
  vector<ListNode*> lists = {
    new ListNode(1, new ListNode(4, new ListNode(5))),
    new ListNode(1, new ListNode(3, new ListNode(4))),
    new ListNode(2, new ListNode(6))};
  ListNode* head = mergeAll(lists);
  cout << head->val;
}
