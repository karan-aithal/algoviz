// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  queue<string> jobs;
  jobs.push("a.pdf");
  jobs.push("b.pdf");
  jobs.push("c.pdf");
  int t = 0;
  while (!jobs.empty()) {
    t += jobs.front().size();
    cout << jobs.front() << " at " << t << "\n";
    jobs.pop();
  }
}
