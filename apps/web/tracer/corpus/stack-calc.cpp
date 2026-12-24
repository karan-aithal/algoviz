// expect: 
#include <bits/stdc++.h>
using namespace std;
int apply(int a, int b, char c) {
  if (c == '+') return a + b;
  if (c == '-') return a - b;
  return a * b;
}
int main() {
  string e = "53+82-*6+";
  vector<int> st;
  for (char c : e) {
    if (isdigit(c)) {
      st.push_back(c - '0');
      continue;
    }
    int b = st.back();
    st.pop_back();
    int a = st.back();
    st.pop_back();
    st.push_back(apply(a, b, c));
  }
  cout << st.back();
}
