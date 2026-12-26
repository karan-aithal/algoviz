// expect: 
#include <bits/stdc++.h>
using namespace std;
string say(int n) {
  static const char* ones[] = {"", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"};
  static const char* tens[] = {"", "ten", "twenty", "thirty", "forty", "fifty"};
  string s;
  if (n >= 100) { s += string(ones[n / 100]) + " hundred "; n %= 100; }
  if (n >= 10) { s += string(tens[n / 10]) + " "; n %= 10; }
  return s + ones[n];
}
int main() { for (int n : {342, 51, 7}) cout << say(n) << ", "; }
