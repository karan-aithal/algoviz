// expect: 
#include <bits/stdc++.h>
using namespace std;
struct Song { string title; int seconds; };
int main() {
  list<Song> songs = {{"one", 215}, {"two", 180}, {"three", 305}};
  songs.push_front({"intro", 40});
  songs.remove_if([](const Song& s) { return s.seconds > 300; });
  int sum = 0;
  for (auto& s : songs) sum += s.seconds;
  cout << sum / 60 << ':' << setw(2) << setfill('0') << sum % 60;
}
