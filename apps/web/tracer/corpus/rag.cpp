// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<int> query = {1, 0, 1};
  vector<vector<int>> docs = {{0,1,0},{1,1,0},{1,0,1}};
  vector<int> score(docs.size(), 0);
  int best = 0;
  for (int d = 0; d < docs.size(); d++) {
    for (int i = 0; i < query.size(); i++) score[d] += query[i] * docs[d][i];
    if (score[d] > score[best]) best = d;
  }
  cout << best;
}
