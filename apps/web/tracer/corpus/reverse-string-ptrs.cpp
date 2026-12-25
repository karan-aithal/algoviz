// expect: two-pointers
#include <bits/stdc++.h>
using namespace std;
void flip(char* s) {
  char* a = s;
  char* b = s + strlen(s) - 1;
  while (a < b) {
    char t = *a;
    *a++ = *b;
    *b-- = t;
  }
}
int main() {
  char word[] = "pointers";
  flip(word);
  puts(word);
}
