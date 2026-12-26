// expect: 
#include <bits/stdc++.h>
using namespace std;
int main() {
  vector<pair<string, string>> log;
  auto say = [&](string who, string what) { log.emplace_back(who, what); if (log.size() > 3) log.erase(log.begin()); };
  say("a", "hi"); say("b", "hello"); say("a", "bye"); say("c", "wait");
  for (auto& [who, what] : log) cout << who << ": " << what << '\n';
}
